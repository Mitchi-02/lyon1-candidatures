import { File } from "node:buffer";
import { randomUUID } from "node:crypto";
import { MINIO_CONFIG, minioClient } from "@/lib/config/storage";

let bucketReady: Promise<void> | null = null;

export async function ensureBucket() {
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

export async function storeFile(file: File) {
    await ensureBucket();
    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = `${randomUUID()}-${file.name}`;

    await minioClient.putObject(MINIO_CONFIG.bucket, filename, buffer);

    const presignedUrl = await minioClient.presignedGetObject(
        MINIO_CONFIG.bucket,
        filename,
        24 * 60 * 60,
        { "response-content-disposition": "inline" }
    );

    // Replace internal endpoint with external URL for the frontend
    const internalUrl = `http://${MINIO_CONFIG.endpoint}:${MINIO_CONFIG.port}`;
    const url = presignedUrl.replace(internalUrl, MINIO_CONFIG.externalUrl);

    return {
        filename,
        url,
    };
}

export async function getFileUrl(filename: string): Promise<string> {
    const presignedUrl = await minioClient.presignedGetObject(
        MINIO_CONFIG.bucket,
        filename,
        24 * 60 * 60,
        {
            "response-content-disposition": "inline",
            "response-content-type": "application/pdf",
        },
    );

    const internalUrl = `http://${MINIO_CONFIG.endpoint}:${MINIO_CONFIG.port}`;
    return presignedUrl.replace(internalUrl, MINIO_CONFIG.externalUrl);
}

export async function deleteFile(filename: string) {
    await minioClient.removeObject(MINIO_CONFIG.bucket, filename);
}
