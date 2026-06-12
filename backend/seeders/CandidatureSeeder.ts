import { db } from "../src/lib/config/db";
import {
    candidatures,
    candidats,
    sessions,
    users,
    statuts,
    evaluations,
    categories,
    refusalReasons,
    TypesCandidatures,
    universites,
    niveaux,
} from "../src/models";
import { and, eq } from "drizzle-orm";
import { readFileSync } from "fs";
import { join } from "path";
import { minioClient, MINIO_CONFIG } from "../src/lib/config/storage";
import { ensureBucket } from "../src/lib/storage";

export default async function CandidatureSeeder() {
    console.log("Candidature seeder started.");
    await ensureBucket();
    const samplePdfPath = join(__dirname, "../public/sample.pdf");
    const pdfBuffer = readFileSync(samplePdfPath);
    const pdfFilename = "XY12-34567-C89-001_demo.pdf";
    await minioClient.putObject(MINIO_CONFIG.bucket, pdfFilename, pdfBuffer);

    const [
        demoSession,
        evaluateurUser,
        statutCategorisee,
        evaluationRefusee,
        categorieOuiPP,
        refusalReason,
        typeEEF,
        universiteLyon2,
        niveauBac2,
        niveauBac1,
    ] = await Promise.all([
        db.query.sessions.findFirst({
            where: eq(sessions.nom, "Master 2 TIW - Session 2025"),
        }),
        db.query.users.findFirst({
            where: eq(users.email, "prof@univ-lyon1.fr"),
        }),
        db.query.statuts.findFirst({
            where: eq(statuts.nom, "evaluee"),
        }),
        db.query.evaluations.findFirst({
            where: eq(evaluations.nom, "Refusé"),
        }),
        db.query.categories.findFirst({
            where: eq(categories.nom, "Oui++"),
        }),
        db.query.refusalReasons.findFirst({
            where: eq(refusalReasons.nom, "Ne correspond pas au profil"),
        }),
        db.query.TypesCandidatures.findFirst({
            where: eq(TypesCandidatures.nom, "EEF"),
        }),
        db.query.universites.findFirst({
            where: eq(universites.nom, "Université Lumière Lyon 2"),
        }),
        db.query.niveaux.findFirst({
            where: eq(niveaux.nom, "Bac+2"),
        }),
        db.query.niveaux.findFirst({
            where: eq(niveaux.nom, "Bac+1"),
        }),
    ]);

    if (
        !demoSession ||
        !statutCategorisee ||
        !evaluationRefusee ||
        !categorieOuiPP ||
        !typeEEF ||
        !universiteLyon2 ||
        !niveauBac2 ||
        !niveauBac1
    ) {
        throw new Error("Required data not found for candidature seeding.");
    }

    let candidat = await db.query.candidats.findFirst({
        where: eq(candidats.ine, "XY12-34567-C89-001"),
    });

    if (!candidat) {
        [candidat] = await db
            .insert(candidats)
            .values({
                ine: "XY12-34567-C89-001",
                nom: "BENHAMMADI",
                prenom: "Ilyas",
                email: "contact@ilyas-benhammadi.com",
                age: 23,
                diplome_annee: 2024,
                diplome_universite_id: universiteLyon2.id,
                diplome_formation: "Informatique",
                diplome_niveau_id: niveauBac2.id,
                diplome_moyenne: "16",
                annee_universite_id: universiteLyon2.id,
                annee_formation: "Formation Actuelle",
                annee_niveau_id: niveauBac1.id,
                moyenne: "13",
                caracteristiques: {},
            })
            .returning();
    } else {
        await db
            .update(candidats)
            .set({
                age: 23,
                diplome_annee: 2024,
                diplome_universite_id: universiteLyon2.id,
                diplome_formation: "Informatique",
                diplome_niveau_id: niveauBac2.id,
                diplome_moyenne: "16",
                annee_universite_id: universiteLyon2.id,
                annee_formation: "Formation Actuelle",
                annee_niveau_id: niveauBac1.id,
                moyenne: "13",
            })
            .where(eq(candidats.id, candidat.id));
    }

    const existingCandidature = await db.query.candidatures.findFirst({
        where: and(
            eq(candidatures.candidat_id, candidat.id),
            eq(candidatures.session_id, demoSession.id),
        ),
    });

    if (!existingCandidature) {
        await db.insert(candidatures).values({
            candidat_id: candidat.id,
            session_id: demoSession.id,
            evaluateur_id: evaluateurUser?.id || null,
            statut_id: statutCategorisee.id,
            categorie_id: categorieOuiPP.id,
            evaluation_id: evaluationRefusee.id,
            refusal_reason_id: refusalReason?.id || null,
            bordereau: "bordereau_demo.xlsx",
            pdf_path: pdfFilename,
            id_externe: "EEF2025-XY12-34567-C89-001",
            type_id: typeEEF.id,
        });
    } else {
        await db
            .update(candidatures)
            .set({
                categorie_id: categorieOuiPP.id,
                pdf_path: pdfFilename,
            })
            .where(eq(candidatures.id, existingCandidature.id));
    }

    console.log("Candidature seeder completed.");
}
