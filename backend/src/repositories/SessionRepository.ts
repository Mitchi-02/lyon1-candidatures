import { db } from "@/lib/config/db";
import { sessions, sessionEvaluateurs, candidatures, sessionStatuses } from "@/models";
import { eq, desc, and, isNull, isNotNull, ilike, count, inArray, sql } from "drizzle-orm";
import { CreateSessionInput, UpdateSessionInput } from "@/lib/schemas";
import { getPaginationOffset } from "@/lib/utils";

export async function findAll(
    page: number = 1,
    page_size: number = 10,
    search?: string,
    evaluateur_id?: number,
    responsable_id?: number,
    type_id?: number,
    year?: string,
) {
    const whereClauses = [isNull(sessions.deleted_at)];

    if (search) {
        whereClauses.push(ilike(sessions.nom, `%${search}%`));
    }

    if (responsable_id) {
        whereClauses.push(eq(sessions.responsable_id, responsable_id));
    }

    if (type_id) {
        whereClauses.push(eq(sessions.type_id, type_id));
    }

    const offset = getPaginationOffset(page, page_size);

    // If filtering by evaluateur, join sessionEvaluateurs
    if (evaluateur_id) {
        const sessionIds = await db
            .select({ id: sessionEvaluateurs.session_id })
            .from(sessionEvaluateurs)
            .where(eq(sessionEvaluateurs.utilisateur_id, evaluateur_id));

        const ids = sessionIds.map((s) => s.id);
        if (ids.length === 0) {
            return [];
        }
        whereClauses.push(inArray(sessions.id, ids));
    }

    let results = await db.query.sessions.findMany({
        where: and(...whereClauses),
        with: {
            type: true,
            status: true,
            formation: true,
            responsable: {
                with: {
                    role: true,
                },
            },
            evaluateurs: {
                with: {
                    evaluateur: {
                        with: {
                            role: true,
                        },
                    },
                },
            },
        },
        orderBy: [desc(sessions.date_debut)],
        limit: page_size,
        offset,
    });

    // Filter by year if provided (e.g., "2023-2024")
    if (year) {
        results = results.filter((session) => {
            const startYear = new Date(session.date_debut).getFullYear();
            const endYear = new Date(session.date_fin).getFullYear();
            const sessionYear = `${startYear}-${endYear}`;
            return sessionYear === year;
        });
    }

    return results;
}

export async function countAll(
    search?: string,
    evaluateur_id?: number,
    responsable_id?: number,
    type_id?: number,
    year?: string,
) {
    const whereClauses = [isNull(sessions.deleted_at)];

    if (search) {
        whereClauses.push(ilike(sessions.nom, `%${search}%`));
    }

    if (responsable_id) {
        whereClauses.push(eq(sessions.responsable_id, responsable_id));
    }

    if (type_id) {
        whereClauses.push(eq(sessions.type_id, type_id));
    }

    if (evaluateur_id) {
        const sessionIds = await db
            .select({ id: sessionEvaluateurs.session_id })
            .from(sessionEvaluateurs)
            .where(eq(sessionEvaluateurs.utilisateur_id, evaluateur_id));

        const ids = sessionIds.map((s) => s.id);
        if (ids.length === 0) {
            return 0;
        }
        whereClauses.push(inArray(sessions.id, ids));
    }

    // If year filter is provided, we need to count with year filter
    if (year) {
        const allResults = await db.query.sessions.findMany({
            where: and(...whereClauses),
            columns: {
                id: true,
                date_debut: true,
                date_fin: true,
            },
        });

        const filtered = allResults.filter((session) => {
            const startYear = new Date(session.date_debut).getFullYear();
            const endYear = new Date(session.date_fin).getFullYear();
            const sessionYear = `${startYear}-${endYear}`;
            return sessionYear === year;
        });

        return filtered.length;
    }

    const [result] = await db
        .select({ count: count() })
        .from(sessions)
        .where(and(...whereClauses));
    return result.count;
}

export async function findById(id: number, evaluateur_id?: number) {
    const whereClauses = [eq(sessions.id, id), isNull(sessions.deleted_at)];

    if (evaluateur_id) {
        const assigned = await db.query.sessionEvaluateurs.findFirst({
            where: and(
                eq(sessionEvaluateurs.session_id, id),
                eq(sessionEvaluateurs.utilisateur_id, evaluateur_id),
            ),
        });
        if (!assigned) {
            return null;
        }
    }

    return await db.query.sessions.findFirst({
        where: and(...whereClauses),
        with: {
            type: true,
            status: true,
            formation: true,
            responsable: {
                with: {
                    role: true,
                },
            },
            evaluateurs: {
                with: {
                    evaluateur: {
                        with: {
                            role: true,
                        },
                    },
                },
            },
        },
    });
}

export async function create(
    data: CreateSessionInput,
    responsable_id: number,
    formation_id: number,
) {
    return await db.transaction(async (tx) => {
        // Get default status
        const defaultStatus = await tx.query.sessionStatuses.findFirst({
            where: eq(sessionStatuses.is_default, true),
        });

        if (!defaultStatus) {
            throw new Error("Default session status not found");
        }

        const [newSession] = await tx
            .insert(sessions)
            .values({
                nom: data.nom,
                date_debut: data.date_debut.toISOString(),
                date_fin: data.date_fin.toISOString(),
                type_id: data.type_id,
                status_id: defaultStatus.id,
                formation_id,
                responsable_id,
                distribution_mode: data.distribution_mode ?? "round_robin",
            })
            .returning();

        if (data.evaluateurs_ids && data.evaluateurs_ids.length > 0) {
            await tx.insert(sessionEvaluateurs).values(
                data.evaluateurs_ids.map((evaluateur_id) => ({
                    session_id: newSession.id,
                    utilisateur_id: evaluateur_id,
                })),
            );
        }

        return await tx.query.sessions.findFirst({
            where: eq(sessions.id, newSession.id),
            with: {
                type: true,
                status: true,
                formation: true,
                responsable: {
                    with: {
                        role: true,
                    },
                },
                evaluateurs: {
                    with: {
                        evaluateur: {
                            with: {
                                role: true,
                            },
                        },
                    },
                },
            },
        });
    });
}

export async function update(
    id: number,
    data: UpdateSessionInput & {
        formation_id?: number;
        responsable_id?: number;
    },
) {
    return await db.transaction(async (tx) => {
        const updateData: {
            updated_at: Date;
            nom?: string;
            date_debut?: string;
            date_fin?: string;
            type_id?: number;
            status_id?: number;
            formation_id?: number;
            responsable_id?: number;
            distribution_mode?: string;
        } = {
            updated_at: new Date(),
        };

        if (data.nom !== undefined) updateData.nom = data.nom;
        if (data.date_debut !== undefined)
            updateData.date_debut = data.date_debut.toISOString();
        if (data.date_fin !== undefined)
            updateData.date_fin = data.date_fin.toISOString();
        if (data.type_id !== undefined) updateData.type_id = data.type_id;
        if (data.status_id !== undefined) updateData.status_id = data.status_id;
        if (data.formation_id !== undefined)
            updateData.formation_id = data.formation_id;
        if (data.responsable_id !== undefined)
            updateData.responsable_id = data.responsable_id;
        if (data.distribution_mode !== undefined)
            updateData.distribution_mode = data.distribution_mode;

        const [updated] = await tx
            .update(sessions)
            .set(updateData)
            .where(eq(sessions.id, id))
            .returning();

        if (!updated) {
            return null;
        }

        if (data.evaluateurs_ids !== undefined) {
            await tx
                .delete(sessionEvaluateurs)
                .where(eq(sessionEvaluateurs.session_id, id));

            if (data.evaluateurs_ids.length > 0) {
                await tx.insert(sessionEvaluateurs).values(
                    data.evaluateurs_ids.map((evaluateur_id) => ({
                        session_id: id,
                        utilisateur_id: evaluateur_id,
                    })),
                );
            }
        }

        return await tx.query.sessions.findFirst({
            where: eq(sessions.id, id),
            with: {
                type: true,
                status: true,
                formation: true,
                responsable: {
                    with: {
                        role: true,
                    },
                },
                evaluateurs: {
                    with: {
                        evaluateur: {
                            with: {
                                role: true,
                            },
                        },
                    },
                },
            },
        });
    });
}

export async function remove(id: number) {
    return await db
        .update(sessions)
        .set({ deleted_at: new Date() })
        .where(eq(sessions.id, id));
}

export async function countCandidaturesBySessionId(sessionId: number) {
    const [result] = await db
        .select({ count: count() })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.deleted_at),
            ),
        );
    return result.count;
}

export async function getCandidatureStats(sessionId: number) {
    const [result] = await db
        .select({
            total: count(),
            with_pdf: count(candidatures.pdf_path),
        })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.session_id, sessionId),
                isNull(candidatures.deleted_at),
            ),
        );

    const total = result.total;
    const withPdf = result.with_pdf;
    return {
        total,
        with_pdf: withPdf,
        missing_pdf: total - withPdf,
    };
}

export async function countCandidaturesBySessionIds(sessionIds: number[]) {
    if (sessionIds.length === 0) return {};

    const results = await db
        .select({
            session_id: candidatures.session_id,
            count: count(),
        })
        .from(candidatures)
        .where(
            and(
                inArray(candidatures.session_id, sessionIds),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.session_id);

    const countsMap: Record<number, number> = {};
    for (const row of results) {
        countsMap[row.session_id] = row.count;
    }
    return countsMap;
}

export async function countCandidaturesByEvaluateur(evaluateur_id: number) {
    const results = await db
        .select({
            session_id: candidatures.session_id,
            count: count(),
        })
        .from(candidatures)
        .where(
            and(
                eq(candidatures.evaluateur_id, evaluateur_id),
                isNull(candidatures.deleted_at),
            ),
        )
        .groupBy(candidatures.session_id);

    const countsMap: Record<number, number> = {};
    for (const row of results) {
        countsMap[row.session_id] = row.count;
    }
    return countsMap;
}
