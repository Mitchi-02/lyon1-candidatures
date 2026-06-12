import { db } from "../src/lib/config/db";
import { evaluations } from "../src/models";

export default async function EvaluationSeeder() {
    console.log("Evaluations seeder started.");

    await db
        .insert(evaluations)
        .values([{ nom: "Accepté" }, { nom: "Refusé" }])
        .onConflictDoNothing();

    console.log("Evaluations seeder completed.");
}
