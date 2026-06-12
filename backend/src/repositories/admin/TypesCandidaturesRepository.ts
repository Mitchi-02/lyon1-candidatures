import { db } from "@/lib/config/db";
import { TypesCandidatures } from "@/models";
import {
    TypeCandidatureCreateInput,
    TypeCandidatureUpdateInput,
} from "@/lib/schemas";
import { eq, isNull, count, and, ilike } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(TypesCandidatures.deleted_at)];

    if (search) {
        conditions.push(ilike(TypesCandidatures.nom, `%${search}%`));
    }

    return db
        .select()
        .from(TypesCandidatures)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(TypesCandidatures.deleted_at)];

    if (search) {
        conditions.push(ilike(TypesCandidatures.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(TypesCandidatures)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.TypesCandidatures.findFirst({
        where: and(eq(TypesCandidatures.id, id), isNull(TypesCandidatures.deleted_at)),
    });
}

export async function create(payload: TypeCandidatureCreateInput) {
    const [created] = await db
        .insert(TypesCandidatures)
        .values({ nom: payload.nom })
        .returning();
    return created;
}

export async function update(id: number, payload: TypeCandidatureUpdateInput) {
    const [updated] = await db
        .update(TypesCandidatures)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(TypesCandidatures.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(TypesCandidatures)
        .set({ deleted_at: new Date() })
        .where(eq(TypesCandidatures.id, id));
}
