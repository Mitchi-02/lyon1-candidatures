import { randomUUID } from "node:crypto";
import { MINIO_CONFIG, minioClient } from "@/lib/config/storage";
import { db } from "@/lib/config/db";
import { uploadChunks } from "@/models";
import { eq, and } from "drizzle-orm";

let bucketReady: Promise<void> | null = null;

async function ensureBucket() {
    if (!bucketReady) {
        bucketReady = (async () => {
            const exists = await minioClient.bucketExists(MINIO_CONFIG.bucket);
            if (!exists) {
                await minioClient.makeBucket(MINIO_CONFIG.bucket);
            }
        })();
    }
    return bucketReady;
}

export interface MultipartUploadSession {
    uploadId: string;
    filename: string;
    minioUploadId: string;
}

export interface ChunkUploadResult {
    etag: string;
    chunkIndex: number;
}

/**
 * Initiate a multipart upload session
 */
export async function initiateMultipartUpload(
    originalFilename: string
): Promise<MultipartUploadSession> {
    console.log("[multipartStorage.initiate] Ensuring bucket exists...");
    await ensureBucket();

    const uploadId = randomUUID();
    const filename = `${randomUUID()}-${originalFilename}`;

    console.log("[multipartStorage.initiate] Initiating MinIO multipart upload:", { bucket: MINIO_CONFIG.bucket, filename });

    // Initiate multipart upload with MinIO
    const minioUploadId = await minioClient.initiateNewMultipartUpload(
        MINIO_CONFIG.bucket,
        filename,
        {}
    );

    console.log("[multipartStorage.initiate] MinIO upload ID:", minioUploadId);

    return {
        uploadId,
        filename,
        minioUploadId,
    };
}

/**
 * Upload a single chunk
 */
export async function uploadChunk(
    uploadId: string,
    chunkIndex: number,
    totalChunks: number,
    chunkBuffer: Buffer,
    filename: string,
    minioUploadId: string
): Promise<ChunkUploadResult> {
    // Upload the chunk to MinIO (part numbers start at 1)
    const partNumber = chunkIndex + 1;
    console.log(`[multipartStorage.uploadChunk] Part ${partNumber}/${totalChunks}, buffer size: ${chunkBuffer.length} bytes`);

    const query = `uploadId=${minioUploadId}&partNumber=${partNumber}`;
    const res = await (minioClient as any).makeRequestAsync(
        {
            method: 'PUT',
            bucketName: MINIO_CONFIG.bucket,
            objectName: filename,
            query,
            headers: {},
        },
        chunkBuffer
    );
    const etag = res.headers.etag as string;
    console.log(`[multipartStorage.uploadChunk] MinIO response etag: ${etag}`);

    // Store chunk metadata in database
    await db.insert(uploadChunks).values({
        upload_id: uploadId,
        chunk_index: chunkIndex,
        total_chunks: totalChunks,
        minio_upload_id: minioUploadId,
        minio_etag: etag,
    });

    console.log(`[multipartStorage.uploadChunk] Chunk metadata saved to DB`);

    return {
        etag,
        chunkIndex,
    };
}

/**
 * Complete the multipart upload
 */
export async function completeMultipartUpload(
    uploadId: string,
    filename: string,
    minioUploadId: string
): Promise<{ filename: string; url: string }> {
    console.log("[multipartStorage.complete] Fetching chunks from DB for uploadId:", uploadId);

    // Get all chunks for this upload, ordered by chunk index
    const chunks = await db
        .select()
        .from(uploadChunks)
        .where(eq(uploadChunks.upload_id, uploadId))
        .orderBy(uploadChunks.chunk_index);

    console.log(`[multipartStorage.complete] Found ${chunks.length} chunks in DB`);

    if (chunks.length === 0) {
        throw new Error("No chunks found for this upload");
    }

    // Verify we have all chunks
    const totalChunks = chunks[0].total_chunks;
    if (chunks.length !== totalChunks) {
        throw new Error(
            `Missing chunks: expected ${totalChunks}, got ${chunks.length}`
        );
    }

    // Prepare parts list for MinIO (part numbers start at 1)
    const parts = chunks.map((chunk: any) => ({
        part: chunk.chunk_index + 1,
        etag: chunk.minio_etag!,
    }));

    console.log("[multipartStorage.complete] Parts for MinIO:", parts);

    // Complete the multipart upload with MinIO
    console.log("[multipartStorage.complete] Completing MinIO multipart upload...");
    await minioClient.completeMultipartUpload(
        MINIO_CONFIG.bucket,
        filename,
        minioUploadId,
        parts
    );
    console.log("[multipartStorage.complete] MinIO multipart upload completed");

    // Generate presigned URL for the completed file
    const presignedUrl = await minioClient.presignedGetObject(
        MINIO_CONFIG.bucket,
        filename,
        24 * 60 * 60, // 24 hours
        { "response-content-disposition": "inline" }
    );

    // Replace internal endpoint with external URL for the frontend
    const internalUrl = `http://${MINIO_CONFIG.endpoint}:${MINIO_CONFIG.port}`;
    const url = presignedUrl.replace(internalUrl, MINIO_CONFIG.externalUrl);

    console.log("[multipartStorage.complete] Presigned URL generated:", url.substring(0, 100) + "...");

    // Clean up chunk records from database
    await db.delete(uploadChunks).where(eq(uploadChunks.upload_id, uploadId));

    return {
        filename,
        url,
    };
}

/**
 * Abort a multipart upload and clean up
 */
export async function abortMultipartUpload(
    uploadId: string,
    filename: string,
    minioUploadId: string
): Promise<void> {
    try {
        // Abort the MinIO multipart upload
        await minioClient.abortMultipartUpload(
            MINIO_CONFIG.bucket,
            filename,
            minioUploadId
        );
    } catch (error) {
        console.error("Error aborting MinIO upload:", error);
    }

    // Clean up chunk records from database
    await db.delete(uploadChunks).where(eq(uploadChunks.upload_id, uploadId));
}

/**
 * Download a file from MinIO to a local path (for processing)
 */
export async function downloadFile(filename: string, localPath: string): Promise<void> {
    await minioClient.fGetObject(MINIO_CONFIG.bucket, filename, localPath);
}
