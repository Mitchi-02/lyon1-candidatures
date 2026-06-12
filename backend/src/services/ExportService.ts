import * as XLSX from "xlsx";
import { db } from "@/lib/config/db";
import { candidatures, candidats, evaluations } from "@/models";
import { eq, and, isNotNull } from "drizzle-orm";
import path from "node:path";
import os from "node:os";
import { promises as fs } from "node:fs";

export interface ExportCandidatureRow {
    id_externe: string;
    nom: string;
    prenom: string;
    email: string;
    decision: string;
}

/**
 * Export candidatures with evaluations to Excel
 * Only exports candidatures that have an evaluation_id (not null)
 */
export async function exportSessionToExcel(
    sessionId: number,
    originalFilename?: string
): Promise<{ filepath: string; filename: string }> {
    // Fetch all candidatures with evaluations for this session
    const results = await db
        .select({
            id_externe: candidats.ine,
            nom: candidats.nom,
            prenom: candidats.prenom,
            email: candidats.email,
            evaluation_nom: evaluations.nom,
        })
        .from(candidatures)
        .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
        .leftJoin(evaluations, eq(candidatures.evaluation_id, evaluations.id))
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNotNull(candidatures.evaluation_id)
            )
        );

    // Transform data for Excel
    const rows: ExportCandidatureRow[] = results.map((row) => ({
        id_externe: row.id_externe,
        nom: row.nom,
        prenom: row.prenom,
        email: row.email || "",
        decision: row.evaluation_nom || "",
    }));

    // Create workbook
    const worksheet = XLSX.utils.json_to_sheet(rows, {
        header: ["id_externe", "nom", "prenom", "email", "decision"],
    });

    // Set column headers in French
    XLSX.utils.sheet_add_aoa(
        worksheet,
        [["ID", "Nom", "Prénom", "Email", "Décision du jury"]],
        { origin: "A1" }
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Candidatures");

    // Generate filename
    const baseFilename = originalFilename
        ? originalFilename.replace(".xlsx", "")
        : `bordereau_session_${sessionId}`;
    const filename = `${baseFilename}_resultats_${Date.now()}.xlsx`;

    // Write to temp file
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "export-"));
    const filepath = path.join(tempDir, filename);

    XLSX.writeFile(workbook, filepath);

    return { filepath, filename };
}

/**
 * Clean up temporary export file
 */
export async function cleanupExportFile(filepath: string): Promise<void> {
    try {
        await fs.unlink(filepath);
        // Try to remove parent directory if empty
        const dir = path.dirname(filepath);
        await fs.rmdir(dir);
    } catch (error) {
        console.error("Error cleaning up export file:", error);
    }
}
