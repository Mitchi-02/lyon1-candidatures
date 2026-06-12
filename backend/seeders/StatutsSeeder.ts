import { db } from "../src/lib/config/db";
import { statuts } from "../src/models";

export default async function StatutsSeeder() {
    console.log("Statuts seeder started.");

    await db
        .insert(statuts)
        .values([
            { nom: "en_attente" },
            { nom: "en_cours" },
            { nom: "categorisee" },
            { nom: "evaluee" },
        ])
        .onConflictDoNothing();

    console.log("Statuts seeder completed.");
}
