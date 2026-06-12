import { db } from "../src/lib/config/db";
import {
    sessions,
    sessionEvaluateurs,
    formations,
    users,
    TypesCandidatures,
    sessionStatuses,
} from "../src/models";
import { eq } from "drizzle-orm";

export default async function SessionSeeder() {
    console.log("Session seeder started.");

    const formation = await db.query.formations.findFirst({
        where: eq(formations.nom, "Master 2 TIW"),
    });
    const responsableUser = await db.query.users.findFirst({
        where: eq(users.email, "responsable@univ-lyon1.fr"),
    });
    const evaluateurUser = await db.query.users.findFirst({
        where: eq(users.email, "prof@univ-lyon1.fr"),
    });
    const typeCandidature = await db.query.TypesCandidatures.findFirst({
        where: eq(TypesCandidatures.nom, "EEF"),
    });
    const sessionStatus = await db.query.sessionStatuses.findFirst({
        where: eq(sessionStatuses.nom, "Terminée"),
    });

    if (!formation || !responsableUser || !typeCandidature || !sessionStatus) {
        throw new Error("Required data not found for session seeding.");
    }

    const sessionName = "Master 2 TIW - Session 2025";
    let session = await db.query.sessions.findFirst({
        where: eq(sessions.nom, sessionName),
    });

    if (!session) {
        [session] = await db
            .insert(sessions)
            .values({
                nom: sessionName,
                date_debut: "2025-01-01",
                date_fin: "2025-05-31",
                type_id: typeCandidature.id,
                status_id: sessionStatus.id,
                formation_id: formation.id,
                responsable_id: responsableUser.id,
            })
            .returning();
    }

    if (evaluateurUser && session) {
        await db
            .insert(sessionEvaluateurs)
            .values({
                session_id: session.id,
                utilisateur_id: evaluateurUser.id,
            })
            .onConflictDoNothing();
    }

    console.log("Session seeder completed.");
}
