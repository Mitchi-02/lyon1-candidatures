import { db } from "@/lib/config/db";
import { universites } from "@/models";
import { UniversiteCreateInput, UniversiteUpdateInput } from "@/lib/schemas";
import { eq, isNull, count, and, ilike, or } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(universites.deleted_at)];

    if (search) {
        conditions.push(
            or(
                ilike(universites.nom, `%${search}%`),
                ilike(universites.pays, `%${search}%`),
            )!,
        );
    }

    return db
        .select()
        .from(universites)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(universites.deleted_at)];

    if (search) {
        conditions.push(
            or(
                ilike(universites.nom, `%${search}%`),
                ilike(universites.pays, `%${search}%`),
            )!,
        );
    }

    const [result] = await db
        .select({ count: count() })
        .from(universites)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.universites.findFirst({
        where: and(eq(universites.id, id), isNull(universites.deleted_at)),
    });
}

export async function create(payload: UniversiteCreateInput) {
    const [created] = await db
        .insert(universites)
        .values({ nom: payload.nom, pays: payload.pays })
        .returning();
    return created;
}

export async function update(id: number, payload: UniversiteUpdateInput) {
    const [updated] = await db
        .update(universites)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(universites.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(universites)
        .set({ deleted_at: new Date() })
        .where(eq(universites.id, id));
}
