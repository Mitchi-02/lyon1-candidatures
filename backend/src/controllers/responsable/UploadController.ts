import { Request, Response } from "express";
import {
    initiateMultipartUpload,
    uploadChunk,
    completeMultipartUpload,
    abortMultipartUpload,
} from "@/lib/multipartStorage";
import { uploadRepository } from "@/repositories/UploadRepository";
import { processBatch } from "@/services/FileProcessingService";
import * as SessionRepository from "@/repositories/SessionRepository";

// Chunk size: 5MB
const CHUNK_SIZE = 5 * 1024 * 1024;

// Store upload sessions in memory (in production, use Redis or similar)
const uploadSessions = new Map<
    string,
    { filename: string; minioUploadId: string; sessionId: number }
>();

export class UploadController {
    /**
     * POST /responsable/uploads/initiate
     * Initiate a chunked file upload
     */
    async initiate(req: Request, res: Response) {
        try {
            const { sessionId, filename, filesize, filetype } = req.body;
            console.log("[UploadController.initiate] Request body:", { sessionId, filename, filesize, filetype });

            if (!sessionId || !filename || !filesize || !filetype) {
                console.log("[UploadController.initiate] Missing required fields");
                return res.status(400).json({
                    error: "Missing required fields: sessionId, filename, filesize, filetype",
                });
            }

            // Validate file type
            if (filetype === "bordereau" && !filename.endsWith(".xlsx")) {
                console.log("[UploadController.initiate] Invalid bordereau file type:", filename);
                return res.status(400).json({
                    error: "Bordereau file must be an Excel file (.xlsx)",
                });
            }

            if (filetype === "zip" && !filename.endsWith(".zip") && !filename.endsWith(".pdf")) {
                return res
                    .status(400)
                    .json({ error: "Archive file must be a ZIP (.zip) or PDF (.pdf)" });
            }

            // Validate file size (max 300MB)
            const maxSize = 300 * 1024 * 1024; // 300MB
            if (filesize > maxSize) {
                return res.status(400).json({
                    error: `File size exceeds maximum allowed size of 300MB`,
                });
            }

            // Verify session ownership
            const userId = (req as any).user?.userId;
            console.log("[UploadController.initiate] User:", userId, "Session:", sessionId);

            const session = await SessionRepository.findById(sessionId);

            if (!session) {
                console.log("[UploadController.initiate] Session not found:", sessionId);
                return res.status(404).json({ error: "Session not found" });
            }
            if (session.responsable_id !== userId) {
                console.log("[UploadController.initiate] Access denied. responsable_id:", session.responsable_id, "userId:", userId);
                return res
                    .status(403)
                    .json({ error: "You don't have access to this session" });
            }

            // Initiate multipart upload
            console.log("[UploadController.initiate] Initiating MinIO multipart upload...");
            const uploadSession = await initiateMultipartUpload(filename);
            console.log("[UploadController.initiate] MinIO upload initiated:", {
                uploadId: uploadSession.uploadId,
                filename: uploadSession.filename,
                minioUploadId: uploadSession.minioUploadId,
            });

            // Store session info
            uploadSessions.set(uploadSession.uploadId, {
                filename: uploadSession.filename,
                minioUploadId: uploadSession.minioUploadId,
                sessionId,
            });

            return res.json({
                uploadId: uploadSession.uploadId,
                chunkSize: CHUNK_SIZE,
            });
        } catch (error) {
            console.error("[UploadController.initiate] ERROR:", error);
            return res.status(500).json({
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to initiate upload",
            });
        }
    }

    /**
     * POST /responsable/uploads/:uploadId/chunk
     * Upload a single chunk
     */
    async chunk(req: Request, res: Response) {
        try {
            const { uploadId } = req.params;
            const chunkIndex = parseInt(req.headers["x-chunk-index"] as string);
            const totalChunks = parseInt(
                req.headers["x-total-chunks"] as string,
            );

            console.log(`[UploadController.chunk] uploadId=${uploadId} chunk=${chunkIndex}/${totalChunks}`);
            console.log(`[UploadController.chunk] Content-Type: ${req.headers["content-type"]}`);

            if (!uploadId || isNaN(chunkIndex) || isNaN(totalChunks)) {
                console.log("[UploadController.chunk] Missing uploadId or chunk headers");
                return res.status(400).json({
                    error: "Missing uploadId or chunk headers",
                });
            }

            // Get upload session
            const sessionInfo = uploadSessions.get(uploadId);
            if (!sessionInfo) {
                console.log("[UploadController.chunk] Upload session not found:", uploadId);
                console.log("[UploadController.chunk] Active sessions:", Array.from(uploadSessions.keys()));
                return res
                    .status(404)
                    .json({ error: "Upload session not found" });
            }

            // Get chunk data from request body (raw buffer)
            const chunks: Buffer[] = [];
            await new Promise<void>((resolve, reject) => {
                req.on("data", (chunk) => chunks.push(chunk));
                req.on("end", resolve);
                req.on("error", reject);
            });

            const chunkBuffer = Buffer.concat(chunks);
            console.log(`[UploadController.chunk] Received buffer size: ${chunkBuffer.length} bytes`);

            if (chunkBuffer.length === 0) {
                console.warn("[UploadController.chunk] WARNING: Empty chunk buffer! Body may have been consumed by body-parser middleware.");
            }

            // Upload chunk to MinIO
            const result = await uploadChunk(
                uploadId,
                chunkIndex,
                totalChunks,
                chunkBuffer,
                sessionInfo.filename,
                sessionInfo.minioUploadId,
            );

            console.log(`[UploadController.chunk] Chunk uploaded to MinIO, etag=${result.etag}`);

            return res.json({
                chunkIndex: result.chunkIndex,
                etag: result.etag,
            });
        } catch (error) {
            console.error("[UploadController.chunk] ERROR:", error);
            return res.status(500).json({
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to upload chunk",
            });
        }
    }

    /**
     * POST /responsable/uploads/:uploadId/complete
     * Complete the multipart upload
     */
    async complete(req: Request, res: Response) {
        try {
            const { uploadId } = req.params;
            console.log("[UploadController.complete] uploadId:", uploadId);

            // Get upload session
            const sessionInfo = uploadSessions.get(uploadId);
            if (!sessionInfo) {
                console.log("[UploadController.complete] Upload session not found:", uploadId);
                return res
                    .status(404)
                    .json({ error: "Upload session not found" });
            }

            console.log("[UploadController.complete] Session info:", sessionInfo);

            // Complete upload in MinIO
            console.log("[UploadController.complete] Completing MinIO multipart upload...");
            const result = await completeMultipartUpload(
                uploadId,
                sessionInfo.filename,
                sessionInfo.minioUploadId,
            );

            console.log("[UploadController.complete] Upload completed:", { filename: result.filename, url: result.url });

            // Clean up session
            uploadSessions.delete(uploadId);

            return res.json({
                filename: result.filename,
                url: result.url,
            });
        } catch (error) {
            console.error("Error completing upload:", error);

            // Try to abort on error
            const sessionInfo = uploadSessions.get(req.params.uploadId);
            if (sessionInfo) {
                try {
                    await abortMultipartUpload(
                        req.params.uploadId,
                        sessionInfo.filename,
                        sessionInfo.minioUploadId,
                    );
                } catch (abortError) {
                    console.error("Error aborting upload:", abortError);
                }
                uploadSessions.delete(req.params.uploadId);
            }

            return res.status(500).json({
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to complete upload",
            });
        }
    }

    /**
     * POST /responsable/uploads/:uploadId/abort
     * Abort and cancel an upload
     */
    async abort(req: Request, res: Response) {
        try {
            const { uploadId } = req.params;

            // Get upload session
            const sessionInfo = uploadSessions.get(uploadId);
            if (!sessionInfo) {
                return res
                    .status(404)
                    .json({ error: "Upload session not found" });
            }

            // Abort upload in MinIO
            await abortMultipartUpload(
                uploadId,
                sessionInfo.filename,
                sessionInfo.minioUploadId,
            );

            // Clean up session
            uploadSessions.delete(uploadId);

            return res.status(204).send();
        } catch (error) {
            console.error("Error aborting upload:", error);
            return res.status(500).json({
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to abort upload",
            });
        }
    }

    /**
     * POST /responsable/uploads/process
     * Process uploaded files (parse Excel, extract ZIP, create candidatures)
     */
    async process(req: Request, res: Response) {
        try {
            const { sessionId, bordereauFilename, archiveFilenames } = req.body;
            console.log("[UploadController.process] Request:", { sessionId, bordereauFilename, archiveFilenames });

            if (!sessionId || (!bordereauFilename && (!archiveFilenames || archiveFilenames.length === 0))) {
                console.log("[UploadController.process] Missing required fields");
                return res.status(400).json({
                    error: "Missing required fields: sessionId and at least one file (bordereauFilename or archiveFilenames)",
                });
            }

            // Verify session ownership
            const userId = (req as any).user?.userId;
            const session = await SessionRepository.findById(sessionId);

            if (!session) {
                return res.status(404).json({ error: "Session not found" });
            }

            if (session.responsable_id !== userId) {
                return res
                    .status(403)
                    .json({ error: "You don't have access to this session" });
            }

            // Create upload batch record
            console.log("[UploadController.process] Creating batch...");
            const batch = await uploadRepository.createBatch({
                session_id: sessionId,
                bordereau_filename: bordereauFilename || undefined,
                zip_filename: archiveFilenames ? JSON.stringify(archiveFilenames) : undefined,
                status: "pending",
                created_by: userId,
            });
            console.log("[UploadController.process] Batch created:", batch.id);

            // Process asynchronously (don't await)
            processBatch(batch.id).catch((error) => {
                console.error("[UploadController.process] Async batch processing ERROR:", error);
            });

            // Return immediately with batch ID
            return res.status(202).json({ batchId: batch.id });
        } catch (error) {
            console.error("Error initiating processing:", error);
            return res.status(500).json({
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to initiate processing",
            });
        }
    }

    /**
     * GET /responsable/uploads/batches/:sessionId
     * Get upload batch history for a session
     */
    async getBatches(req: Request, res: Response) {
        try {
            const sessionId = parseInt(req.params.sessionId);

            if (isNaN(sessionId)) {
                return res.status(400).json({ error: "Invalid session ID" });
            }

            // Verify session ownership
            const userId = (req as any).user?.userId;
            const session = await SessionRepository.findById(sessionId);

            if (!session) {
                return res.status(404).json({ error: "Session not found" });
            }

            if (session.responsable_id !== userId) {
                return res
                    .status(403)
                    .json({ error: "You don't have access to this session" });
            }

            // Get batches
            const batches =
                await uploadRepository.getBatchesBySession(sessionId);

            return res.json({ data: batches });
        } catch (error) {
            console.error("Error getting batches:", error);
            return res.status(500).json({
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to get batches",
            });
        }
    }

    /**
     * GET /responsable/uploads/batches/:batchId/status
     * Get batch processing status
     */
    async getBatchStatus(req: Request, res: Response) {
        try {
            const batchId = parseInt(req.params.batchId);

            if (isNaN(batchId)) {
                return res.status(400).json({ error: "Invalid batch ID" });
            }

            // Get batch status
            const status = await uploadRepository.getBatchStatus(batchId);

            if (!status) {
                return res.status(404).json({ error: "Batch not found" });
            }

            // Calculate progress percentage
            const progress =
                status.total_candidates && status.processed_candidates
                    ? Math.round(
                          (status.processed_candidates /
                              status.total_candidates) *
                              100,
                      )
                    : 0;

            return res.json({
                status: status.status,
                progress,
                candidates: status.processed_candidates,
                duplicates: status.duplicates_count,
                missingPdfs: status.missing_pdfs,
                error: status.error_message,
            });
        } catch (error) {
            console.error("Error getting batch status:", error);
            return res.status(500).json({
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to get batch status",
            });
        }
    }
}

export const uploadController = new UploadController();
