import { db } from "@/lib/config/db";
import {
    candidats,
    candidatures,
    sessions,
    universites,
    niveaux,
    universiteFormationComments,
    evaluations,
} from "@/models";
import { and, eq, isNull, sql, gte, lt } from "drizzle-orm";

interface UniversityStats {
    universite: {
        id: number;
        nom: string;
        pays: string | null;
    };
    candidatures_annee_courante: number;
    candidatures_annees_precedentes: number;
    recrutes: number;
    niveau: string; // Calculé à partir de la moyenne des notes
    commentaires: string[];
}

interface UniversityHistoryEntry {
    candidat_nom: string;
    candidat_prenom: string;
    annee: number | null;
    niveau: string | null;
    moyenne: string | null;
}

/**
 * Repository pour les statistiques liées aux universités
 */
export class UniversityStatsRepository {
    /**
     * Calcule le niveau basé sur la moyenne (ex: moyenne/20)
     */
    private static calculateNiveau(avgMoyenne: number): string {
        if (avgMoyenne >= 16) return "Excellent";
        if (avgMoyenne >= 14) return "Très Bien";
        if (avgMoyenne >= 12) return "Bien";
        if (avgMoyenne >= 10) return "Passable";
        return "Insuffisant";
    }

    /**
     * Parse une moyenne qui peut être sous différents formats (ex: "14.5", "14/20", "14,5")
     */
    private static parseMoyenne(moyenne: string | null): number | null {
        if (!moyenne) return null;
        // Enlever le "/20" si présent
        const cleaned = moyenne.replace(/\/20/gi, "").replace(",", ".").trim();
        const parsed = parseFloat(cleaned);
        return isNaN(parsed) ? null : parsed;
    }

    /**
     * Obtient les statistiques pour une université spécifique d'un candidat
     * @param universiteId - ID de l'université
     * @param formationId - ID de la formation (pour les commentaires)
     */
    static async getUniversityStats(
        universiteId: number,
        formationId: number
    ): Promise<UniversityStats | null> {
        // 1. Récupérer les infos de l'université
        const universite = await db.query.universites.findFirst({
            where: and(
                eq(universites.id, universiteId),
                isNull(universites.deleted_at)
            ),
        });

        if (!universite) return null;

        const currentYear = new Date().getFullYear();

        // 2. Compter les candidatures de l'année courante
        const candidaturesAnneeCouranteResult = await db
            .select({ count: sql<number>`count(*)` })
            .from(candidatures)
            .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
            .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
            .where(
                and(
                    eq(candidats.diplome_universite_id, universiteId),
                    isNull(candidatures.deleted_at),
                    gte(sessions.date_debut, `${currentYear}-01-01`)
                )
            );

        // 3. Compter les candidatures des années précédentes
        const candidaturesAnneesPrecedentesResult = await db
            .select({ count: sql<number>`count(*)` })
            .from(candidatures)
            .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
            .innerJoin(sessions, eq(candidatures.session_id, sessions.id))
            .where(
                and(
                    eq(candidats.diplome_universite_id, universiteId),
                    isNull(candidatures.deleted_at),
                    lt(sessions.date_debut, `${currentYear}-01-01`)
                )
            );

        // 4. Compter les recrutés (évaluation = Accepté)
        const recrutesResult = await db
            .select({ count: sql<number>`count(*)` })
            .from(candidatures)
            .innerJoin(candidats, eq(candidatures.candidat_id, candidats.id))
            .innerJoin(evaluations, eq(candidatures.evaluation_id, evaluations.id))
            .where(
                and(
                    eq(candidats.diplome_universite_id, universiteId),
                    isNull(candidatures.deleted_at),
                    eq(evaluations.nom, "Accepté")
                )
            );

        // 5. Calculer la moyenne des notes pour déterminer le niveau
        const moyennesResult = await db
            .select({ moyenne: candidats.moyenne })
            .from(candidats)
            .innerJoin(candidatures, eq(candidatures.candidat_id, candidats.id))
            .where(
                and(
                    eq(candidats.diplome_universite_id, universiteId),
                    isNull(candidatures.deleted_at)
                )
            );

        const moyennes = moyennesResult
            .map((r) => this.parseMoyenne(r.moyenne))
            .filter((m): m is number => m !== null);

        const avgMoyenne =
            moyennes.length > 0
                ? moyennes.reduce((a, b) => a + b, 0) / moyennes.length
                : 0;

        // 6. Récupérer les commentaires pour cette université/formation
        const commentairesResult = await db.query.universiteFormationComments.findMany({
            where: and(
                eq(universiteFormationComments.universite_id, universiteId),
                eq(universiteFormationComments.formation_id, formationId)
            ),
        });

        return {
            universite: {
                id: universite.id,
                nom: universite.nom,
                pays: universite.pays,
            },
            candidatures_annee_courante: Number(candidaturesAnneeCouranteResult[0]?.count ?? 0),
            candidatures_annees_precedentes: Number(candidaturesAnneesPrecedentesResult[0]?.count ?? 0),
            recrutes: Number(recrutesResult[0]?.count ?? 0),
            niveau: this.calculateNiveau(avgMoyenne),
            commentaires: commentairesResult.map((c) => c.commentaire),
        };
    }

    /**
     * Obtient l'historique des candidats d'une université
     * @param universiteId - ID de l'université
     * @param limit - Nombre maximum de résultats (default 50)
     */
    static async getUniversityHistory(
        universiteId: number,
        limit: number = 50
    ): Promise<UniversityHistoryEntry[]> {
        const result = await db
            .select({
                candidat_nom: candidats.nom,
                candidat_prenom: candidats.prenom,
                annee: candidats.diplome_annee,
                niveau_nom: niveaux.nom,
                moyenne: candidats.moyenne,
            })
            .from(candidats)
            .innerJoin(candidatures, eq(candidatures.candidat_id, candidats.id))
            .leftJoin(niveaux, eq(candidats.diplome_niveau_id, niveaux.id))
            .where(
                and(
                    eq(candidats.diplome_universite_id, universiteId),
                    isNull(candidatures.deleted_at)
                )
            )
            .orderBy(sql`${candidats.diplome_annee} DESC NULLS LAST`)
            .limit(limit);

        return result.map((r) => ({
            candidat_nom: r.candidat_nom,
            candidat_prenom: r.candidat_prenom,
            annee: r.annee,
            niveau: r.niveau_nom,
            moyenne: r.moyenne,
        }));
    }

    /**
     * Ajoute un commentaire pour une paire université/formation
     */
    static async addComment(
        universiteId: number,
        formationId: number,
        commentaire: string
    ) {
        return db.insert(universiteFormationComments).values({
            universite_id: universiteId,
            formation_id: formationId,
            commentaire,
        }).returning();
    }

    /**
     * Met à jour un commentaire
     */
    static async updateComment(id: number, commentaire: string) {
        return db
            .update(universiteFormationComments)
            .set({ commentaire, updated_at: new Date() })
            .where(eq(universiteFormationComments.id, id))
            .returning();
    }

    /**
     * Supprime un commentaire
     */
    static async deleteComment(id: number) {
        return db
            .delete(universiteFormationComments)
            .where(eq(universiteFormationComments.id, id))
            .returning();
    }
}
