import { db } from "@/lib/config/db";
import { users } from "@/models";
import { eq, count, or, isNull } from "drizzle-orm";
import bcrypt from "bcrypt";
import GlobalError from "@/lib/GlobalError";
import { ProfileUpdateInput } from "@/lib/schemas";
import { ilike, and } from "drizzle-orm";
import { getPaginationOffset } from "@/lib/utils";

export function findById(id: number) {
    return db.query.users.findFirst({
        where: and(eq(users.id, id), isNull(users.deleted_at)),
        with: { role: true },
    });
}

export function findByIdWithPassword(id: number) {
    return db.query.users.findFirst({
        where: eq(users.id, id),
        with: { role: true },
    });
}

export async function updateProfile(id: number, payload: ProfileUpdateInput) {
    try {
        await db
            .update(users)
            .set({ ...payload, updated_at: new Date() })
            .where(eq(users.id, id));
    } catch (error: unknown) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
            throw new GlobalError("Email déjà utilisé", 409);
        }
        throw error;
    }

    const user = await findById(id);
    if (!user) throw new GlobalError("Utilisateur introuvable", 404);
    return user;
}

export async function updatePassword(
    id: number,
    currentPassword: string,
    newPassword: string,
): Promise<void> {
    const user = await findByIdWithPassword(id);
    if (!user) throw new GlobalError("Utilisateur introuvable", 404);

    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) throw new GlobalError("Mot de passe actuel incorrect", 401);

    const hashed = await bcrypt.hash(newPassword, 10);
    await db
        .update(users)
        .set({ password: hashed, updated_at: new Date() })
        .where(eq(users.id, id));
}

export async function listByRole(
    page: number = 1,
    page_size: number = 10,
    role_id?: number,
    search?: string,
) {
    const whereClauses = [isNull(users.deleted_at)];
    if (role_id) {
        whereClauses.push(eq(users.role_id, role_id));
    }
    if (search) {
        whereClauses.push(
            or(
                ilike(users.nom, `%${search}%`),
                ilike(users.prenom, `%${search}%`),
                ilike(users.email, `%${search}%`),
            )!,
        );
    }
    const offset = getPaginationOffset(page, page_size);
    return db.query.users.findMany({
        where: and(...whereClauses),
        with: { role: true },
        limit: page_size,
        offset,
    });
}

export async function countByRole(role_id?: number, search?: string) {
    const whereClauses = [isNull(users.deleted_at)];
    if (role_id) {
        whereClauses.push(eq(users.role_id, role_id));
    }
    if (search) {
        whereClauses.push(
            or(
                ilike(users.nom, `%${search}%`),
                ilike(users.prenom, `%${search}%`),
                ilike(users.email, `%${search}%`),
            )!,
        );
    }
    const [result] = await db
        .select({ count: count() })
        .from(users)
        .where(and(...whereClauses));
    return result.count;
}

export async function create(payload: {
    nom: string;
    prenom: string;
    email: string;
    password: string;
    role_id: number;
}) {
    const hashed = await bcrypt.hash(payload.password, 10);

    try {
        const [newUser] = await db
            .insert(users)
            .values({
                ...payload,
                password: hashed,
            })
            .returning({ id: users.id });

        return findById(newUser.id);
    } catch (error: unknown) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
            throw new GlobalError("Email déjà utilisé", 409);
        }
        throw error;
    }
}

export async function update(
    id: number,
    payload: {
        nom?: string;
        prenom?: string;
        email?: string;
        role_id?: number;
    },
) {
    try {
        await db
            .update(users)
            .set({ ...payload, updated_at: new Date() })
            .where(eq(users.id, id));
    } catch (error: unknown) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
            throw new GlobalError("Email déjà utilisé", 409);
        }
        throw error;
    }

    const user = await findById(id);
    if (!user) throw new GlobalError("Utilisateur introuvable", 404);
    return user;
}

export async function remove(id: number) {
    const user = await findById(id);
    if (!user) throw new GlobalError("Utilisateur introuvable", 404);

    await db
        .update(users)
        .set({ deleted_at: new Date(), updated_at: new Date() })
        .where(eq(users.id, id));
}
