import { db } from "../src/lib/config/db";
import { refusalReasons } from "../src/models";

export default async function RefusalReasonsSeeder() {
    console.log("Refusal reasons seeder started.");

    await db
        .insert(refusalReasons)
        .values([
            { nom: "Dossier incomplet" },
            { nom: "Niveau insuffisant" },
            { nom: "Manque d'expérience" },
            { nom: "Ne correspond pas au profil" },
            { nom: "Trop de candidats" },
            { nom: "Recommandations insuffisantes" },
            { nom: "Résultats académiques faibles" },
            { nom: "Projet professionnel peu clair" },
        ])
        .onConflictDoNothing();

    console.log("Refusal reasons seeder completed.");
}
