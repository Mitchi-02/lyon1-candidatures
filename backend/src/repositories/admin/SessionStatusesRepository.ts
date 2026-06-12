import { db } from "@/lib/config/db";
import { sessionStatuses } from "@/models";
import { SessionStatusCreateInput, SessionStatusUpdateInput } from "@/lib/schemas";
import { eq, isNull, count, and, ilike } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(sessionStatuses.deleted_at)];

    if (search) {
        conditions.push(ilike(sessionStatuses.nom, `%${search}%`));
    }

    return db
        .select()
        .from(sessionStatuses)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(sessionStatuses.deleted_at)];

    if (search) {
        conditions.push(ilike(sessionStatuses.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(sessionStatuses)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.sessionStatuses.findFirst({
        where: and(eq(sessionStatuses.id, id), isNull(sessionStatuses.deleted_at)),
    });
}

export async function create(payload: SessionStatusCreateInput) {
    const [created] = await db
        .insert(sessionStatuses)
        .values({ nom: payload.nom })
        .returning();
    return created;
}

export async function update(id: number, payload: SessionStatusUpdateInput) {
    const [updated] = await db
        .update(sessionStatuses)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(sessionStatuses.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(sessionStatuses)
        .set({ deleted_at: new Date() })
        .where(eq(sessionStatuses.id, id));
}
