import { config } from "dotenv";
import { Client } from "minio";
config();

export const MINIO_CONFIG = {
    endpoint: process.env.MINIO_ENDPOINT || "localhost",
    port: parseInt(process.env.MINIO_PORT || "9000"),
    accessKey: process.env.MINIO_ACCESS_KEY || "user",
    secretKey: process.env.MINIO_SECRET_KEY || "password",
    bucket: process.env.MINIO_BUCKET || "test",
    useSSL: process.env.MINIO_USE_SSL === "true",
    externalUrl: process.env.MINIO_EXTERNAL_URL || "http://localhost:9000",
};

export const minioClient = new Client({
    endPoint: MINIO_CONFIG.endpoint,
    port: MINIO_CONFIG.port,
    useSSL: MINIO_CONFIG.useSSL,
    accessKey: MINIO_CONFIG.accessKey,
    secretKey: MINIO_CONFIG.secretKey,
});
