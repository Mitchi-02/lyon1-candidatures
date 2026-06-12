import { db } from "@/lib/config/db";
import { bilanRecommandations } from "@/models";
import {
    BilanRecommandationCreateInput,
    BilanRecommandationUpdateInput,
} from "@/lib/schemas";
import { eq, isNull, count, and, ilike } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(bilanRecommandations.deleted_at)];

    if (search) {
        conditions.push(ilike(bilanRecommandations.nom, `%${search}%`));
    }

    return db
        .select()
        .from(bilanRecommandations)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(bilanRecommandations.deleted_at)];

    if (search) {
        conditions.push(ilike(bilanRecommandations.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(bilanRecommandations)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.bilanRecommandations.findFirst({
        where: and(eq(bilanRecommandations.id, id), isNull(bilanRecommandations.deleted_at)),
    });
}

export async function create(payload: BilanRecommandationCreateInput) {
    const [created] = await db
        .insert(bilanRecommandations)
        .values({ nom: payload.nom })
        .returning();
    return created;
}

export async function update(
    id: number,
    payload: BilanRecommandationUpdateInput,
) {
    const [updated] = await db
        .update(bilanRecommandations)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(bilanRecommandations.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(bilanRecommandations)
        .set({ deleted_at: new Date() })
        .where(eq(bilanRecommandations.id, id));
}
