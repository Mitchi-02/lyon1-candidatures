import { db } from "@/lib/config/db";
import { roles } from "@/models";
import { and, ilike, count, isNull } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export function findAll() {
    return db.query.roles.findMany({
        where: isNull(roles.deleted_at),
    });
}

export async function list(
    page: number = 1,
    page_size: number = 10,
    search?: string,
) {
    const offset = getPaginationOffset(page, page_size);
    const conditions = [isNull(roles.deleted_at)];

    if (search) {
        conditions.push(ilike(roles.nom, `%${search}%`));
    }

    return db
        .select()
        .from(roles)
        .where(and(...conditions))
        .limit(page_size)
        .offset(offset);
}

export async function countAll(search?: string) {
    const conditions = [isNull(roles.deleted_at)];

    if (search) {
        conditions.push(ilike(roles.nom, `%${search}%`));
    }

    const [result] = await db
        .select({ count: count() })
        .from(roles)
        .where(and(...conditions));
    return result.count;
}
