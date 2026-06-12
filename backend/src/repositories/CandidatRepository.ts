import { db } from "@/lib/config/db";
import { candidats } from "@/models";
import { eq } from "drizzle-orm";
import type { CandidatAnnotationUpdateInput } from "@/lib/schemas";

export class CandidatRepository {
    async updateAnnotation(
        candidatId: number,
        data: CandidatAnnotationUpdateInput,
    ) {
        await db
            .update(candidats)
            .set({
                ...data,
                updated_at: new Date(),
            })
            .where(eq(candidats.id, candidatId));

        return db.query.candidats.findFirst({
            where: eq(candidats.id, candidatId),
            with: {
                diplome_universite: true,
                diplome_niveau: true,
                annee_universite: true,
                annee_niveau: true,
                bilan_recommandation: true,
            },
        });
    }
}
