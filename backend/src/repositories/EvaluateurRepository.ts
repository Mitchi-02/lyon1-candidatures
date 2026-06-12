import { db } from "@/lib/config/db";
import { EVALUATEUR_ROLE } from "@/lib/constants";
import { EvaluateurCreateInput, EvaluateurUpdateInput } from "@/lib/schemas";
import { roles, users } from "@/models";
import { and, eq, isNull, or, ilike } from "drizzle-orm";

export async function listEvaluateurs(formationId: number, search?: string) {
    const results = await db
        .select()
        .from(users)
        .innerJoin(roles, eq(users.role_id, roles.id))
        .where(
            and(
                eq(users.formation_id, formationId),
                eq(roles.nom, EVALUATEUR_ROLE),
                isNull(users.deleted_at),
                search
                    ? or(
                          ilike(users.nom, `%${search}%`),
                          ilike(users.prenom, `%${search}%`),
                          ilike(users.email, `%${search}%`),
                      )
                    : undefined,
            ),
        );
    return results;
}

export async function getEvaluateur(id: number, formationId?: number) {
    const conditions = [
        eq(users.id, id),
        eq(roles.nom, EVALUATEUR_ROLE),
        isNull(users.deleted_at),
    ];

    if (formationId !== undefined) {
        conditions.push(eq(users.formation_id, formationId));
    }

    const result = await db
        .select()
        .from(users)
        .innerJoin(roles, eq(users.role_id, roles.id))
        .where(and(...conditions));
    return result[0] ? result[0] : null;
}

export async function createEvaluateur(
    payload: EvaluateurCreateInput & {
        formation_id: number;
    },
) {
    const role = await db.query.roles.findFirst({
        where: eq(roles.nom, EVALUATEUR_ROLE),
    });
    if (!role) throw new Error("Role evaluateur not found");

    const [created] = await db
        .insert(users)
        .values({
            nom: payload.nom,
            prenom: payload.prenom,
            email: payload.email,
            password: payload.password,
            role_id: role.id,
            formation_id: payload.formation_id,
        })
        .returning();

    return { users: created, roles: role };
}

export async function updateEvaluateur(
    id: number,
    payload: EvaluateurUpdateInput,
    formationId: number,
) {
    const role = await db.query.roles.findFirst({
        where: eq(roles.nom, EVALUATEUR_ROLE),
    });
    if (!role) throw new Error("Role evaluateur not found");

    const conditions = [
        eq(users.id, id),
        eq(users.role_id, role.id),
        isNull(users.deleted_at),
        eq(users.formation_id, formationId),
    ];

    const [updated] = await db
        .update(users)
        .set({ ...payload, updated_at: new Date() })
        .where(and(...conditions))
        .returning();

    if (!updated) return null;

    return { users: updated, roles: role };
}

export async function deleteEvaluateur(id: number, formationId: number) {
    const conditions = [
        eq(users.id, id),
        isNull(users.deleted_at),
        eq(users.formation_id, formationId),
    ];

    return db
        .update(users)
        .set({ deleted_at: new Date(), updated_at: new Date() })
        .where(and(...conditions));
}
