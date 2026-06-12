import { useState, useCallback } from "react";
import { UPLOAD_CONFIG } from "@/lib/constants";
import { responsableUploadsApi } from "@/api/endpoints/responsable/uploads";

export interface ChunkedUploadOptions {
  file: File;
  sessionId: number;
  filetype: "bordereau" | "zip";
  onProgress?: (progress: number) => void;
  onComplete?: (result: { filename: string; url: string }) => void;
  onError?: (error: Error) => void;
}

export interface UploadState {
  isUploading: boolean;
  progress: number;
  error: Error | null;
}

export function useChunkedUpload() {
  const [uploads, setUploads] = useState<Map<string, UploadState>>(new Map());

  const upload = useCallback(async (options: ChunkedUploadOptions) => {
    const { file, sessionId, filetype, onProgress, onComplete, onError } = options;

    console.log("[useChunkedUpload] Starting upload:", {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      filetype,
      sessionId,
    });

    try {
      // Initiate upload
      console.log("[useChunkedUpload] Initiating upload...");
      const { uploadId, chunkSize } =
        await responsableUploadsApi.initiateUpload({
          sessionId,
          filename: file.name,
          filesize: file.size,
          filetype,
        });
      console.log("[useChunkedUpload] Upload initiated:", { uploadId, chunkSize });

      // Calculate total chunks
      const totalChunks = Math.ceil(file.size / chunkSize);
      console.log("[useChunkedUpload] Total chunks:", totalChunks);

      // Split file into chunks and upload sequentially
      let uploadedBytes = 0;

      for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
        const start = chunkIndex * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        const chunk = file.slice(start, end);

        console.log(`[useChunkedUpload] Uploading chunk ${chunkIndex + 1}/${totalChunks} (${chunk.size} bytes)`);

        // Upload chunk as raw binary with byte-level progress
        await responsableUploadsApi.uploadChunk(
          uploadId,
          chunkIndex,
          totalChunks,
          chunk,
          (event) => {
            const currentProgress = uploadedBytes + event.loaded;
            const percent = Math.round((currentProgress / file.size) * 100);
            onProgress?.(Math.min(percent, 99));
          }
        );

        uploadedBytes += chunk.size;
        console.log(`[useChunkedUpload] Chunk ${chunkIndex + 1}/${totalChunks} uploaded OK`);
      }

      // Complete upload
      console.log("[useChunkedUpload] Completing upload...");
      const result = await responsableUploadsApi.completeUpload(uploadId);
      console.log("[useChunkedUpload] Upload completed:", result);

      onComplete?.(result);
    } catch (error) {
      console.error("[useChunkedUpload] Upload FAILED:", error);
      const err = error instanceof Error ? error : new Error("Upload failed");
      onError?.(err);
      throw err;
    }
  }, []);

  const abort = useCallback(async (uploadId: string) => {
    try {
      await responsableUploadsApi.abortUpload(uploadId);
    } catch (error) {
      console.error("Error aborting upload:", error);
      throw error;
    }
  }, []);

  return { upload, abort };
}
