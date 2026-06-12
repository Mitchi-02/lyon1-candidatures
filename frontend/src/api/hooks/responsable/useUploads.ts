import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { responsableUploadsApi } from "@/api/endpoints/responsable/uploads";
import type { ProcessFilesPayload } from "@/api/endpoints/responsable/uploads";

export function useProcessUpload() {
  return useMutation({
    mutationFn: (payload: ProcessFilesPayload) =>
      responsableUploadsApi.processFiles(payload),
  });
}

/**
 * Invalidate all upload-related queries to refresh UI after batch completion
 */
export function useInvalidateUploadData() {
  const queryClient = useQueryClient();

  return useCallback(
    (sessionId: number) => {
      queryClient.invalidateQueries({
        queryKey: ["upload-batches", sessionId],
      });
      queryClient.invalidateQueries({
        queryKey: ["responsableSessions"],
      });
    },
    [queryClient]
  );
}

export function useUploadBatches(sessionId: number) {
  return useQuery({
    queryKey: ["upload-batches", sessionId],
    queryFn: () => responsableUploadsApi.getBatches(sessionId),
    enabled: !!sessionId,
  });
}

export function useBatchStatus(batchId: number | null, enabled: boolean) {
  return useQuery({
    queryKey: ["batch-status", batchId],
    queryFn: () => responsableUploadsApi.getBatchStatus(batchId!),
    enabled: enabled && !!batchId,
    refetchInterval: (query) => {
      // Only poll if status is 'processing' or 'pending'
      const status = query.state.data?.status;
      if (status === "processing" || status === "pending") {
        return 2000; // Poll every 2s
      }
      return false; // Stop polling
    },
  });
}
