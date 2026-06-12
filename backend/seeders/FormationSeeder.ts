import { db } from "../src/lib/config/db";
import { formations, niveaux, users } from "../src/models";
import { eq } from "drizzle-orm";

export default async function FormationsSeeder() {
    console.log("Formations seeder started.");

    const bac5 = await db.query.niveaux.findFirst({
        where: eq(niveaux.nom, "Bac+5"),
    });
    const responsableUser = await db.query.users.findFirst({
        where: eq(users.email, "responsable@univ-lyon1.fr"),
    });

    if (!bac5 || !responsableUser) {
        throw new Error(
            "Required data not found: 'Bac+5' niveau or responsable user.",
        );
    }

    await db
        .insert(formations)
        .values([
            {
                nom: "Master 2 TIW",
                niveau_id: bac5.id,
                responsable_id: responsableUser.id,
                caracteristiques: ["niveau_data", "niveau_dev"],
            },
        ])
        .onConflictDoNothing();

    const formation = await db.query.formations.findFirst({
        where: eq(formations.nom, "Master 2 TIW"),
    });
    const evaluateurUser = await db.query.users.findFirst({
        where: eq(users.email, "prof@univ-lyon1.fr"),
    });

    if (formation && evaluateurUser) {
        await db
            .update(users)
            .set({ formation_id: formation.id })
            .where(eq(users.id, evaluateurUser.id));
    }

    console.log("Formations seeder completed.");
}
