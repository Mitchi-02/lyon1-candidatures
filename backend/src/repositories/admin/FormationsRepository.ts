import { db } from "@/lib/config/db";
import { formations } from "@/models";
import { FormationCreateInput, FormationUpdateInput } from "@/lib/schemas";
import { eq, isNull, count, and, ilike } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(formations.deleted_at)];

    if (search) {
        conditions.push(ilike(formations.nom, `%${search}%`));
    }

    return db
        .select()
        .from(formations)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(formations.deleted_at)];

    if (search) {
        conditions.push(ilike(formations.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(formations)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.formations.findFirst({
        where: and(eq(formations.id, id), isNull(formations.deleted_at)),
    });
}

export async function create(payload: FormationCreateInput) {
    const [created] = await db
        .insert(formations)
        .values({
            nom: payload.nom,
            niveau_id: payload.niveau_id,
            responsable_id: payload.responsable_id,
            caracteristiques: payload.caracteristiques,
        })
        .returning();
    return created;
}

export async function update(id: number, payload: FormationUpdateInput) {
    const [updated] = await db
        .update(formations)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(formations.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(formations)
        .set({ deleted_at: new Date() })
        .where(eq(formations.id, id));
}

export async function getByResponsableId(responsableId: number) {
    return db.query.formations.findFirst({
        where: and(
            eq(formations.responsable_id, responsableId),
            isNull(formations.deleted_at),
        ),
    });
}
