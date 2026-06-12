import { db } from "@/lib/config/db";
import { statuts } from "@/models";
import { StatutCreateInput, StatutUpdateInput } from "@/lib/schemas";
import { eq, isNull, count, and, ilike } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(statuts.deleted_at)];

    if (search) {
        conditions.push(ilike(statuts.nom, `%${search}%`));
    }

    return db
        .select()
        .from(statuts)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(statuts.deleted_at)];

    if (search) {
        conditions.push(ilike(statuts.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(statuts)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.statuts.findFirst({
        where: and(eq(statuts.id, id), isNull(statuts.deleted_at)),
    });
}

export async function create(payload: StatutCreateInput) {
    const [created] = await db
        .insert(statuts)
        .values({ nom: payload.nom })
        .returning();
    return created;
}

export async function update(id: number, payload: StatutUpdateInput) {
    const [updated] = await db
        .update(statuts)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(statuts.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(statuts)
        .set({ deleted_at: new Date() })
        .where(eq(statuts.id, id));
}
