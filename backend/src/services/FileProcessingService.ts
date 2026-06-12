import * as XLSX from "xlsx";
import unzipper from "unzipper";
import { createReadStream, createWriteStream, promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { db } from "@/lib/config/db";
import {
    uploadBatches,
    candidats,
    candidatures,
    sessions,
    sessionEvaluateurs,
} from "@/models";
import { eq, and, isNull } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { downloadFile } from "@/lib/multipartStorage";
import { MINIO_CONFIG, minioClient } from "@/lib/config/storage";
import { ensureBucket } from "@/lib/storage";

export interface BordereauRow {
    id_externe: string;
    nom: string;
    prenom: string;
    email: string;
}

/**
 * Parse Excel bordereau file and extract candidate data
 */
export async function parseBordereauExcel(
    filepath: string
): Promise<BordereauRow[]> {
    try {
        console.log("[parseBordereauExcel] Reading file:", filepath);

        const workbook = XLSX.readFile(filepath);
        console.log("[parseBordereauExcel] Sheet names:", workbook.SheetNames);

        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        console.log("[parseBordereauExcel] Sheet range:", worksheet["!ref"]);

        // Get all rows as raw arrays (no header inference)
        const allRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: "",
        });
        console.log(`[parseBordereauExcel] Total raw rows: ${allRows.length}`);

        // Find the header row by looking for a cell that is exactly "NOM"
        let headerRowIndex = -1;
        const colMap = { id: -1, nom: -1, prenom: -1, email: -1 };

        for (let i = 0; i < allRows.length; i++) {
            const row = allRows[i];
            for (let j = 0; j < row.length; j++) {
                const cellVal = String(row[j] || "").trim().toUpperCase();
                if (cellVal === "NOM") {
                    headerRowIndex = i;
                    colMap.nom = j;

                    // Scan the same row for other columns
                    for (let k = 0; k < row.length; k++) {
                        const v = String(row[k] || "").trim().toLowerCase();
                        if (
                            v.startsWith("identifiant") ||
                            v === "id" ||
                            v.includes("id externe") ||
                            v === "id_externe"
                        ) {
                            colMap.id = k;
                        } else if (
                            v.startsWith("prénom") ||
                            v.startsWith("prenom")
                        ) {
                            colMap.prenom = k;
                        } else if (
                            v.includes("courriel") ||
                            v.includes("email") ||
                            v.includes("e-mail")
                        ) {
                            colMap.email = k;
                        }
                    }
                    break;
                }
            }
            if (headerRowIndex !== -1) break;
        }

        console.log(
            `[parseBordereauExcel] Header row index: ${headerRowIndex}, column mapping:`,
            colMap
        );

        if (headerRowIndex === -1 || colMap.id === -1 || colMap.nom === -1) {
            throw new Error(
                "Could not identify column headers in the Excel file. Expected columns containing: Identifiant/ID, NOM, Prénom(s)"
            );
        }

        // Parse data rows after the header
        const candidates: BordereauRow[] = [];
        for (let i = headerRowIndex + 1; i < allRows.length; i++) {
            const row = allRows[i];
            const id_externe = String(row[colMap.id] || "").trim();
            const nom = String(row[colMap.nom] || "").trim();
            const prenom =
                colMap.prenom !== -1
                    ? String(row[colMap.prenom] || "").trim()
                    : "";
            const email =
                colMap.email !== -1
                    ? String(row[colMap.email] || "").trim()
                    : "";

            // Skip empty rows or rows without required fields
            if (!id_externe || !nom) continue;

            console.log(
                `[parseBordereauExcel] Found candidate at row ${i}:`,
                { id_externe, nom, prenom, email }
            );

            candidates.push({
                id_externe,
                nom,
                prenom,
                email,
            });
        }

        console.log(
            `[parseBordereauExcel] Parsed ${candidates.length} candidates from ${allRows.length} rows`
        );

        return candidates;
    } catch (error) {
        console.error("[parseBordereauExcel] ERROR:", error);
        throw new Error(
            `Failed to parse bordereau Excel file: ${error instanceof Error ? error.message : "Unknown error"}`
        );
    }
}

/**
 * Extract ZIP archive and match PDFs to candidate IDs
 * Returns a map of id_externe -> local file path
 */
export async function extractZipAndMatchPDFs(
    zipPath: string,
    candidateIds: string[]
): Promise<Map<string, string>> {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "zip-extract-"));
    const pdfMap = new Map<string, string>();

    try {
        // Extract ZIP archive
        await new Promise<void>((resolve, reject) => {
            createReadStream(zipPath)
                .pipe(unzipper.Extract({ path: tempDir }))
                .on("close", resolve)
                .on("error", reject);
        });

        // Read extracted files
        const files = await fs.readdir(tempDir, { recursive: true });

        for (const file of files) {
            const fullPath = path.join(tempDir, file as string);
            const stats = await fs.stat(fullPath);

            // Skip directories
            if (stats.isDirectory()) continue;

            // Only process PDF files
            if (!file.toString().toLowerCase().endsWith(".pdf")) continue;

            // Extract filename without extension
            const basename = path.basename(file.toString(), ".pdf");

            // Try to match with candidate IDs
            // The PDF filename should match the id_externe (e.g., "XY12-34567-C89-001.pdf")
            const matchingId = candidateIds.find((id) => basename === id);

            if (matchingId) {
                // Store the full path for later upload to MinIO
                pdfMap.set(matchingId, fullPath);
            }
        }

        return pdfMap;
    } catch (error) {
        // Clean up on error only — caller handles cleanup after uploading to MinIO
        await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
        console.error("Error extracting ZIP:", error);
        throw new Error(
            `Failed to extract ZIP archive: ${error instanceof Error ? error.message : "Unknown error"}`
        );
    }
}

/**
 * Match a single PDF file to candidate IDs by filename
 * Returns a map of id_externe -> local file path
 * originalFilename should be the original upload name (without UUID prefix)
 */
export function matchSinglePDF(
    pdfPath: string,
    originalFilename: string,
    candidateIds: string[]
): Map<string, string> {
    const pdfMap = new Map<string, string>();
    const basename = path.basename(originalFilename, ".pdf");
    const matchingId = candidateIds.find((id) => basename === id);
    if (matchingId) {
        pdfMap.set(matchingId, pdfPath);
    }
    return pdfMap;
}

/**
 * Strip the UUID prefix added by MinIO storage (format: "uuid-originalname")
 */
function stripUuidPrefix(filename: string): string {
    // UUID format: 8-4-4-4-12 hex chars = 36 chars + 1 dash separator = 37 chars
    const uuidPrefixPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/;
    return filename.replace(uuidPrefixPattern, "");
}

/**
 * Process archive files (ZIP or PDF) and match PDFs to candidate IDs
 * Returns a combined map of id_externe -> local file path
 */
export async function processArchiveFiles(
    archivePaths: { filename: string; localPath: string }[],
    candidateIds: string[]
): Promise<Map<string, string>> {
    const combinedMap = new Map<string, string>();

    for (const { filename, localPath } of archivePaths) {
        if (filename.toLowerCase().endsWith(".zip")) {
            const zipMap = await extractZipAndMatchPDFs(localPath, candidateIds);
            for (const [id, pdfPath] of zipMap) {
                combinedMap.set(id, pdfPath);
            }
        } else if (filename.toLowerCase().endsWith(".pdf")) {
            const originalName = stripUuidPrefix(path.basename(filename));
            const pdfMap = matchSinglePDF(localPath, originalName, candidateIds);
            for (const [id, pdfPath] of pdfMap) {
                combinedMap.set(id, pdfPath);
            }
        }
    }

    return combinedMap;
}

/**
 * Upload a local PDF file to MinIO and return the object key
 */
async function uploadPdfToMinio(localPath: string): Promise<string> {
    await ensureBucket();
    const originalName = path.basename(localPath);
    const objectKey = `${randomUUID()}-${originalName}`;
    await minioClient.fPutObject(MINIO_CONFIG.bucket, objectKey, localPath);
    return objectKey;
}

/**
 * Upload all matched PDFs to MinIO
 * Transforms a map of id_externe -> local path into id_externe -> MinIO object key
 */
async function uploadMatchedPdfsToMinio(
    pdfMap: Map<string, string>
): Promise<Map<string, string>> {
    const minioMap = new Map<string, string>();
    for (const [idExterne, localPath] of pdfMap) {
        console.log(`[uploadMatchedPdfsToMinio] Uploading ${localPath} to MinIO...`);
        const objectKey = await uploadPdfToMinio(localPath);
        console.log(`[uploadMatchedPdfsToMinio] ${idExterne} -> ${objectKey}`);
        minioMap.set(idExterne, objectKey);
    }
    return minioMap;
}

/**
 * Process an upload batch: parse Excel, extract ZIP, create candidatures
 */
export async function processBatch(batchId: number): Promise<void> {
    console.log(`[processBatch] Starting batch ${batchId}`);

    const batch = await db
        .select()
        .from(uploadBatches)
        .where(eq(uploadBatches.id, batchId))
        .limit(1);

    if (batch.length === 0) {
        throw new Error(`Upload batch ${batchId} not found`);
    }

    const batchData = batch[0];
    console.log("[processBatch] Batch data:", {
        id: batchData.id,
        session_id: batchData.session_id,
        bordereau_filename: batchData.bordereau_filename,
        zip_filename: batchData.zip_filename,
        status: batchData.status,
    });

    try {
        // Update status to processing
        await db
            .update(uploadBatches)
            .set({ status: "processing", updated_at: new Date() })
            .where(eq(uploadBatches.id, batchId));

        // Create temp directory for downloads
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "batch-process-"));
        console.log("[processBatch] Temp directory:", tempDir);

        // Parse archive filenames from JSON array (or legacy single filename)
        let archiveFilenames: string[] = [];
        if (batchData.zip_filename) {
            try {
                const parsed = JSON.parse(batchData.zip_filename);
                archiveFilenames = Array.isArray(parsed) ? parsed : [batchData.zip_filename];
            } catch {
                // Legacy format: single filename string
                archiveFilenames = [batchData.zip_filename];
            }
        }

        // Download bordereau if present
        let candidates: BordereauRow[] = [];
        if (batchData.bordereau_filename) {
            const bordereauPath = path.join(tempDir, batchData.bordereau_filename);
            console.log("[processBatch] Downloading bordereau from MinIO:", batchData.bordereau_filename);
            await downloadFile(batchData.bordereau_filename, bordereauPath);
            const fileStats = await fs.stat(bordereauPath);
            console.log("[processBatch] Bordereau file size:", fileStats.size, "bytes");

            console.log("[processBatch] Parsing bordereau...");
            candidates = await parseBordereauExcel(bordereauPath);
            console.log(`[processBatch] Parsed ${candidates.length} candidates`);
        }

        // Download and process archive files
        let pdfMap = new Map<string, string>();
        if (archiveFilenames.length > 0) {
            const archivePaths: { filename: string; localPath: string }[] = [];
            for (const archiveFilename of archiveFilenames) {
                const localPath = path.join(tempDir, archiveFilename);
                console.log("[processBatch] Downloading archive from MinIO:", archiveFilename);
                await downloadFile(archiveFilename, localPath);
                archivePaths.push({ filename: archiveFilename, localPath });
            }

            // If no bordereau, match against existing candidatures in session
            let candidateIds: string[];
            if (candidates.length > 0) {
                candidateIds = candidates.map((c) => c.id_externe);
            } else {
                // Fetch existing candidature IDs from the session
                const existingCandidatures = await db
                    .select({ id_externe: candidatures.id_externe })
                    .from(candidatures)
                    .where(
                        and(
                            eq(candidatures.session_id, batchData.session_id),
                            isNull(candidatures.deleted_at),
                        )
                    );
                candidateIds = existingCandidatures
                    .map((c) => c.id_externe)
                    .filter((id): id is string => id !== null);
            }

            const localPdfMap = await processArchiveFiles(archivePaths, candidateIds);
            console.log(`[processBatch] Matched ${localPdfMap.size} PDFs from ${archiveFilenames.length} archive file(s)`);

            // Upload matched PDFs to MinIO and get object keys
            pdfMap = await uploadMatchedPdfsToMinio(localPdfMap);
        }

        // Get session data
        const session = await db
            .select()
            .from(sessions)
            .where(eq(sessions.id, batchData.session_id))
            .limit(1);

        if (session.length === 0) {
            throw new Error(`Session ${batchData.session_id} not found`);
        }

        const sessionData = session[0];

        // Get session evaluators for round-robin assignment
        const distributionMode = sessionData.distribution_mode || "round_robin";
        let evaluateurIds: number[] = [];
        let roundRobinIndex = 0;

        if (distributionMode === "round_robin") {
            const sessionEvals = await db
                .select({ utilisateur_id: sessionEvaluateurs.utilisateur_id })
                .from(sessionEvaluateurs)
                .where(eq(sessionEvaluateurs.session_id, batchData.session_id));
            evaluateurIds = sessionEvals.map((e) => e.utilisateur_id);
        }

        // Process candidates in a transaction
        console.log("[processBatch] Starting database transaction...");
        await db.transaction(async (tx: any) => {
            let newCount = 0;
            let duplicatesCount = 0;
            let missingPdfsCount = 0;

            if (candidates.length > 0) {
                // Bordereau provided: create/update candidats and candidatures
                for (const candidate of candidates) {
                    const existingCandidat = await tx
                        .select()
                        .from(candidats)
                        .where(eq(candidats.ine, candidate.id_externe))
                        .limit(1);

                    let candidatId: number;

                    if (existingCandidat.length > 0) {
                        candidatId = existingCandidat[0].id;
                        await tx
                            .update(candidats)
                            .set({
                                nom: candidate.nom,
                                prenom: candidate.prenom,
                                email: candidate.email || null,
                                updated_at: new Date(),
                            })
                            .where(eq(candidats.id, candidatId));
                    } else {
                        const newCandidat = await tx
                            .insert(candidats)
                            .values({
                                ine: candidate.id_externe,
                                nom: candidate.nom,
                                prenom: candidate.prenom,
                                email: candidate.email || null,
                                caracteristiques: {},
                            })
                            .returning({ id: candidats.id });

                        candidatId = newCandidat[0].id;
                    }

                    const pdfPath = pdfMap.get(candidate.id_externe) || null;
                    if (!pdfPath) {
                        missingPdfsCount++;
                    }

                    const existingCandidature = await tx
                        .select({ id: candidatures.id })
                        .from(candidatures)
                        .where(
                            and(
                                eq(candidatures.candidat_id, candidatId),
                                eq(candidatures.session_id, batchData.session_id),
                                isNull(candidatures.deleted_at),
                            ),
                        )
                        .limit(1);

                    if (existingCandidature.length > 0) {
                        await tx
                            .update(candidatures)
                            .set({
                                bordereau: batchData.bordereau_filename!,
                                pdf_path: pdfPath ?? undefined,
                                id_externe: candidate.id_externe,
                                updated_at: new Date(),
                            })
                            .where(eq(candidatures.id, existingCandidature[0].id));
                        duplicatesCount++;
                    } else {
                        let assignedEvaluateurId: number | null = null;
                        if (distributionMode === "round_robin" && evaluateurIds.length > 0) {
                            assignedEvaluateurId = evaluateurIds[roundRobinIndex++ % evaluateurIds.length];
                        } else if (distributionMode === "responsable") {
                            assignedEvaluateurId = sessionData.responsable_id;
                        }
                        // distributionMode === "none" → assignedEvaluateurId stays null
                        await tx.insert(candidatures).values({
                            candidat_id: candidatId,
                            session_id: batchData.session_id,
                            evaluateur_id: assignedEvaluateurId,
                            statut_id: 1,
                            bordereau: batchData.bordereau_filename!,
                            pdf_path: pdfPath,
                            id_externe: candidate.id_externe,
                            type_id: sessionData.type_id,
                        });
                        newCount++;
                    }
                }
            } else if (pdfMap.size > 0) {
                // Archive-only: attach PDFs to existing candidatures by id_externe
                console.log("[processBatch] Archive-only mode: updating existing candidatures with PDFs");
                for (const [idExterne, pdfPath] of pdfMap) {
                    const existingCandidature = await tx
                        .select({ id: candidatures.id })
                        .from(candidatures)
                        .where(
                            and(
                                eq(candidatures.id_externe, idExterne),
                                eq(candidatures.session_id, batchData.session_id),
                                isNull(candidatures.deleted_at),
                            ),
                        )
                        .limit(1);

                    if (existingCandidature.length > 0) {
                        await tx
                            .update(candidatures)
                            .set({
                                pdf_path: pdfPath,
                                updated_at: new Date(),
                            })
                            .where(eq(candidatures.id, existingCandidature[0].id));
                        duplicatesCount++;
                    }
                }
            }

            console.log(`[processBatch] Transaction complete: ${newCount} new, ${duplicatesCount} duplicates updated, ${missingPdfsCount} missing PDFs`);

            // Update batch with results
            await tx
                .update(uploadBatches)
                .set({
                    status: "completed",
                    total_candidates: candidates.length || pdfMap.size,
                    processed_candidates: newCount || duplicatesCount,
                    duplicates_count: duplicatesCount,
                    missing_pdfs: missingPdfsCount,
                    updated_at: new Date(),
                })
                .where(eq(uploadBatches.id, batchId));
        });

        console.log(`[processBatch] Batch ${batchId} completed successfully`);

        // Clean up temp files
        await fs.rm(tempDir, { recursive: true, force: true });
    } catch (error) {
        console.error("[processBatch] ERROR:", error);

        // Update batch with error
        await db
            .update(uploadBatches)
            .set({
                status: "error",
                error_message:
                    error instanceof Error ? error.message : "Unknown error",
                updated_at: new Date(),
            })
            .where(eq(uploadBatches.id, batchId));

        throw error;
    }
}
