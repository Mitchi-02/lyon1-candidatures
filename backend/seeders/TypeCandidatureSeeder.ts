import { db } from "../src/lib/config/db";
import { TypesCandidatures } from "../src/models";

export default async function TypeCandidatureSeeder() {
    console.log("Type sessions seeder started.");

    await db
        .insert(TypesCandidatures)
        .values([{ nom: "EEF" }, { nom: "eCandidat" }])
        .onConflictDoNothing();

    console.log("Type sessions seeder completed.");
}
