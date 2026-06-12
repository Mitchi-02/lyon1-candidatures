import { db } from "../src/lib/config/db";
import { niveaux } from "../src/models";

export default async function NiveauSeeder() {
    console.log("Niveaux seeder started.");

    await db
        .insert(niveaux)
        .values([
            { nom: "Bac+1" },
            { nom: "Bac+2" },
            { nom: "Bac+3" },
            { nom: "Bac+4" },
            { nom: "Bac+5" },
            { nom: "Autre" },
        ])
        .onConflictDoNothing();

    console.log("Niveaux seeder completed.");
}
