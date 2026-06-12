import { db } from "@/lib/config/db";
import { niveaux } from "@/models";
import { NiveauCreateInput, NiveauUpdateInput } from "@/lib/schemas";
import { eq, isNull, count, ilike, and, or } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function listWithSearch(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const whereClauses = [isNull(niveaux.deleted_at)];
    if (search) {
        whereClauses.push(ilike(niveaux.nom, `%${search}%`));
    }
    const offset = getPaginationOffset(page, page_size);
    return db
        .select()
        .from(niveaux)
        .where(and(...whereClauses))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const whereClauses = [isNull(niveaux.deleted_at)];
    if (search) {
        whereClauses.push(ilike(niveaux.nom, `%${search}%`));
    }
    const [result] = await db
        .select({ count: count() })
        .from(niveaux)
        .where(and(...whereClauses));
    return result.count;
}

export async function get(id: number) {
    return db.query.niveaux.findFirst({
        where: and(eq(niveaux.id, id), isNull(niveaux.deleted_at)),
    });
}

export async function create(payload: NiveauCreateInput) {
    const [created] = await db
        .insert(niveaux)
        .values({ nom: payload.nom })
        .returning();
    return created;
}

export async function update(id: number, payload: NiveauUpdateInput) {
    const [updated] = await db
        .update(niveaux)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(niveaux.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(niveaux)
        .set({ deleted_at: new Date() })
        .where(eq(niveaux.id, id));
}
