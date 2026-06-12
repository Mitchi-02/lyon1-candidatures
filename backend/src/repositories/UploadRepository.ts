import { db } from "@/lib/config/db";
import { uploadBatches, uploadChunks } from "@/models";
import { eq, and, desc } from "drizzle-orm";

export interface CreateUploadBatchData {
    session_id: number;
    bordereau_filename?: string;
    zip_filename?: string;
    status: string;
    created_by: number;
}

export interface UpdateUploadBatchData {
    bordereau_filename?: string;
    zip_filename?: string;
    status?: string;
    total_candidates?: number;
    processed_candidates?: number;
    missing_pdfs?: number;
    error_message?: string;
}

export class UploadRepository {
    /**
     * Create a new upload batch
     */
    async createBatch(data: CreateUploadBatchData) {
        const result = await db
            .insert(uploadBatches)
            .values({
                ...data,
                created_at: new Date(),
                updated_at: new Date(),
            })
            .returning();

        return result[0];
    }

    /**
     * Update an upload batch
     */
    async updateBatch(id: number, data: UpdateUploadBatchData) {
        const result = await db
            .update(uploadBatches)
            .set({
                ...data,
                updated_at: new Date(),
            })
            .where(eq(uploadBatches.id, id))
            .returning();

        return result[0];
    }

    /**
     * Get batch by ID
     */
    async getBatchById(id: number) {
        const result = await db
            .select()
            .from(uploadBatches)
            .where(eq(uploadBatches.id, id))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Get all batches for a session
     */
    async getBatchesBySession(sessionId: number) {
        return db
            .select()
            .from(uploadBatches)
            .where(eq(uploadBatches.session_id, sessionId))
            .orderBy(desc(uploadBatches.created_at));
    }

    /**
     * Get batch status
     */
    async getBatchStatus(id: number) {
        const result = await db
            .select({
                id: uploadBatches.id,
                status: uploadBatches.status,
                total_candidates: uploadBatches.total_candidates,
                processed_candidates: uploadBatches.processed_candidates,
                duplicates_count: uploadBatches.duplicates_count,
                missing_pdfs: uploadBatches.missing_pdfs,
                error_message: uploadBatches.error_message,
            })
            .from(uploadBatches)
            .where(eq(uploadBatches.id, id))
            .limit(1);

        return result[0] || null;
    }
}

export const uploadRepository = new UploadRepository();
