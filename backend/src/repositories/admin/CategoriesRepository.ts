import { db } from "@/lib/config/db";
import { categories } from "@/models";
import { CategorieCreateInput, CategorieUpdateInput } from "@/lib/schemas";
import { eq, isNull, count, and, ilike } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(categories.deleted_at)];

    if (search) {
        conditions.push(ilike(categories.nom, `%${search}%`));
    }

    return db
        .select()
        .from(categories)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(categories.deleted_at)];

    if (search) {
        conditions.push(ilike(categories.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(categories)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.categories.findFirst({
        where: and(eq(categories.id, id), isNull(categories.deleted_at)),
    });
}

export async function create(payload: CategorieCreateInput) {
    const [created] = await db
        .insert(categories)
        .values({ nom: payload.nom })
        .returning();
    return created;
}

export async function update(id: number, payload: CategorieUpdateInput) {
    const [updated] = await db
        .update(categories)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(categories.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(categories)
        .set({ deleted_at: new Date() })
        .where(eq(categories.id, id));
}
