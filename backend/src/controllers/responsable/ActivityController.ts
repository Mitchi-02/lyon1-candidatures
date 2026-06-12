import { Request, Response } from "express";
import { z } from "zod";
import { db } from "@/lib/config/db";
import {
    candidatures,
    sessions,
    candidats,
} from "@/models";
import {
    eq,
    and,
    isNull,
    isNotNull,
    desc,
    inArray,
    gte,
    sql,
    or,
    ilike,
    SQL,
} from "drizzle-orm";
import { paginationQuerySchema } from "@/lib/schemas";

const activityQuerySchema = paginationQuerySchema.extend({
    date_filter: z.enum(["today", "yesterday", "week", "month"]).optional(),
    type: z.enum(["evaluation", "decision", "import"]).optional(),
});

type ActivityQuery = z.infer<typeof activityQuerySchema>;

export async function list(
    req: Request<unknown, unknown, unknown, ActivityQuery>,
    res: Response,
) {
    const query = activityQuerySchema.parse(req.query);
    const page = query.page || 1;
    const pageSize = query.page_size || 10;
    const offset = (page - 1) * pageSize;

    // Get session IDs for this responsable
    const sessionIds = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(
            and(
                eq(sessions.responsable_id, req.user.userId),
                isNull(sessions.deleted_at),
            ),
        );

    if (sessionIds.length === 0) {
        return res.status(200).json({
            data: [],
            meta: { total: 0, page, page_size: pageSize },
        });
    }

    const ids = sessionIds.map((s) => s.id);

    // Build where conditions
    const conditions: SQL[] = [
        inArray(candidatures.session_id, ids),
        isNull(candidatures.deleted_at),
    ];

    // Date filter
    if (query.date_filter) {
        const now = new Date();
        let dateFrom: Date;

        switch (query.date_filter) {
            case "today":
                dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case "yesterday": {
                const yesterday = new Date(now);
                yesterday.setDate(yesterday.getDate() - 1);
                dateFrom = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
                break;
            }
            case "week":
                dateFrom = new Date(now);
                dateFrom.setDate(dateFrom.getDate() - 7);
                break;
            case "month":
                dateFrom = new Date(now);
                dateFrom.setDate(dateFrom.getDate() - 30);
                break;
        }

        conditions.push(gte(candidatures.updated_at, dateFrom));
    }

    // Type filter
    if (query.type) {
        switch (query.type) {
            case "evaluation":
                conditions.push(isNotNull(candidatures.evaluation_id));
                break;
            case "decision":
                conditions.push(isNotNull(candidatures.categorie_id));
                break;
            case "import":
                conditions.push(isNull(candidatures.evaluation_id));
                conditions.push(isNull(candidatures.categorie_id));
                break;
        }
    }

    // Search filter — join candidats for name search
    if (query.search) {
        const searchPattern = `%${query.search}%`;
        // We need a subquery approach: get candidat IDs matching the search
        const matchingCandidats = await db
            .select({ id: candidats.id })
            .from(candidats)
            .where(
                or(
                    ilike(candidats.nom, searchPattern),
                    ilike(candidats.prenom, searchPattern),
                ),
            );
        const matchingCandidatIds = matchingCandidats.map((c) => c.id);

        // Also search session names
        const matchingSessions = await db
            .select({ id: sessions.id })
            .from(sessions)
            .where(
                and(
                    inArray(sessions.id, ids),
                    ilike(sessions.nom, searchPattern),
                ),
            );
        const matchingSessionIds = matchingSessions.map((s) => s.id);

        if (matchingCandidatIds.length === 0 && matchingSessionIds.length === 0) {
            return res.status(200).json({
                data: [],
                meta: { total: 0, page, page_size: pageSize },
            });
        }

        const searchConditions: SQL[] = [];
        if (matchingCandidatIds.length > 0) {
            searchConditions.push(inArray(candidatures.candidat_id, matchingCandidatIds));
        }
        if (matchingSessionIds.length > 0) {
            searchConditions.push(inArray(candidatures.session_id, matchingSessionIds));
        }
        conditions.push(or(...searchConditions)!);
    }

    const whereClause = and(...conditions);

    // Count total
    const [{ total }] = await db
        .select({ total: sql<number>`count(*)::int` })
        .from(candidatures)
        .where(whereClause);

    // Fetch paginated data with relations
    const data = await db.query.candidatures.findMany({
        where: whereClause,
        with: {
            candidat: true,
            session: true,
            evaluateur: true,
            statut: true,
            categorie: true,
            evaluation: true,
        },
        orderBy: [desc(candidatures.updated_at)],
        limit: pageSize,
        offset,
    });

    // Map to activity items
    const activities = data.map((c) => {
        const evaluateurName = c.evaluateur
            ? `${c.evaluateur.prenom} ${c.evaluateur.nom}`
            : null;
        const candidatName = c.candidat
            ? `${c.candidat.nom} ${c.candidat.prenom}`
            : "";
        const sessionName = (c.session as any)?.nom || "";

        let type: string;
        let action: string;
        if (c.evaluation) {
            type = "evaluation";
            action = `a évalué ${candidatName} comme ${(c.evaluation as any).nom}`;
        } else if (c.categorie) {
            type = "decision";
            action = `a catégorisé ${candidatName} comme ${(c.categorie as any).nom}`;
        } else {
            type = "import";
            action = `a importé ${candidatName}`;
        }

        return {
            id: c.id,
            type,
            user: evaluateurName
                ? {
                      name: evaluateurName,
                      initials: evaluateurName
                          .split(" ")
                          .map((w: string) => w[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase(),
                  }
                : null,
            action,
            target: sessionName || undefined,
            timestamp: c.updated_at
                ? new Date(c.updated_at).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                  })
                : "",
            date: c.updated_at ? new Date(c.updated_at).toISOString() : "",
        };
    });

    return res.status(200).json({
        data: activities,
        meta: { total, page, page_size: pageSize },
    });
}
