import { db } from "@/lib/config/db";
import { refusalReasons } from "@/models";
import { RefusalReasonCreateInput, RefusalReasonUpdateInput } from "@/lib/schemas";
import { eq, isNull, count, and, ilike } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(refusalReasons.deleted_at)];

    if (search) {
        conditions.push(ilike(refusalReasons.nom, `%${search}%`));
    }

    return db
        .select()
        .from(refusalReasons)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(refusalReasons.deleted_at)];

    if (search) {
        conditions.push(ilike(refusalReasons.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(refusalReasons)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.refusalReasons.findFirst({
        where: and(eq(refusalReasons.id, id), isNull(refusalReasons.deleted_at)),
    });
}

export async function create(payload: RefusalReasonCreateInput) {
    const [created] = await db
        .insert(refusalReasons)
        .values({ nom: payload.nom })
        .returning();
    return created;
}

export async function update(id: number, payload: RefusalReasonUpdateInput) {
    const [updated] = await db
        .update(refusalReasons)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(refusalReasons.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(refusalReasons)
        .set({ deleted_at: new Date() })
        .where(eq(refusalReasons.id, id));
}
