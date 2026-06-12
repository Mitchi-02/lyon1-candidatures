import { db } from "@/lib/config/db";
import { evaluations } from "@/models";
import { EvaluationCreateInput, EvaluationUpdateInput } from "@/lib/schemas";
import { eq, isNull, count, and, ilike } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(evaluations.deleted_at)];

    if (search) {
        conditions.push(ilike(evaluations.nom, `%${search}%`));
    }

    return db
        .select()
        .from(evaluations)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(evaluations.deleted_at)];

    if (search) {
        conditions.push(ilike(evaluations.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(evaluations)
        .where(and(...conditions));
    return result.count;
}

export async function get(id: number) {
    return db.query.evaluations.findFirst({
        where: and(eq(evaluations.id, id), isNull(evaluations.deleted_at)),
    });
}

export async function create(payload: EvaluationCreateInput) {
    const [created] = await db
        .insert(evaluations)
        .values({ nom: payload.nom })
        .returning();
    return created;
}

export async function update(id: number, payload: EvaluationUpdateInput) {
    const [updated] = await db
        .update(evaluations)
        .set({ ...payload, updated_at: new Date() })
        .where(eq(evaluations.id, id))
        .returning();
    return updated;
}

export async function remove(id: number) {
    return db
        .update(evaluations)
        .set({ deleted_at: new Date() })
        .where(eq(evaluations.id, id));
}
