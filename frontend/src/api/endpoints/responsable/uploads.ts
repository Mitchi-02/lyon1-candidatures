import apiClient from "@/lib/apiClient";

export interface InitiateUploadPayload {
  sessionId: number;
  filename: string;
  filesize: number;
  filetype: "bordereau" | "zip";
}

export interface InitiateUploadResponse {
  uploadId: string;
  chunkSize: number;
}

export interface ChunkResponse {
  chunkIndex: number;
  etag: string;
}

export interface CompleteUploadResponse {
  filename: string;
  url: string;
}

export interface ProcessFilesPayload {
  sessionId: number;
  bordereauFilename?: string;
  archiveFilenames?: string[];
}

export interface ProcessResponse {
  batchId: number;
}

export interface UploadBatch {
  id: number;
  session_id: number;
  bordereau_filename?: string;
  zip_filename?: string;
  status: string;
  total_candidates?: number;
  processed_candidates?: number;
  missing_pdfs?: number;
  error_message?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface BatchStatusResponse {
  status: string;
  progress: number;
  candidates?: number;
  duplicates?: number;
  missingPdfs?: number;
  error?: string;
}

export interface ApiResponse<T> {
  data: T;
}

export const responsableUploadsApi = {
  initiateUpload: async (
    payload: InitiateUploadPayload
  ): Promise<InitiateUploadResponse> => {
    const response = await apiClient.post("/responsable/uploads/initiate", payload);
    return response.data;
  },

  uploadChunk: async (
    uploadId: string,
    chunkIndex: number,
    totalChunks: number,
    chunk: Blob,
    onUploadProgress?: (progressEvent: { loaded: number; total?: number }) => void
  ): Promise<ChunkResponse> => {
    const response = await apiClient.post(
      `/responsable/uploads/${uploadId}/chunk`,
      chunk,
      {
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Chunk-Index": chunkIndex.toString(),
          "X-Total-Chunks": totalChunks.toString(),
        },
        onUploadProgress,
      }
    );
    return response.data;
  },

  completeUpload: async (uploadId: string): Promise<CompleteUploadResponse> => {
    const response = await apiClient.post(
      `/responsable/uploads/${uploadId}/complete`
    );
    return response.data;
  },

  abortUpload: async (uploadId: string): Promise<void> => {
    await apiClient.post(`/responsable/uploads/${uploadId}/abort`);
  },

  processFiles: async (payload: ProcessFilesPayload): Promise<ProcessResponse> => {
    const response = await apiClient.post("/responsable/uploads/process", payload);
    return response.data;
  },

  getBatches: async (sessionId: number): Promise<ApiResponse<UploadBatch[]>> => {
    const response = await apiClient.get(`/responsable/uploads/batches/${sessionId}`);
    return response.data;
  },

  getBatchStatus: async (batchId: number): Promise<BatchStatusResponse> => {
    const response = await apiClient.get(
      `/responsable/uploads/batches/${batchId}/status`
    );
    return response.data;
  },
};
