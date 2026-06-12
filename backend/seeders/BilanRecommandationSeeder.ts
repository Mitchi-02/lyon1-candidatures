import { db } from "../src/lib/config/db";
import { bilanRecommandations } from "../src/models";

export default async function BilanRecommandationsSeeder() {
    console.log("Bilan recommandations seeder started.");

    await db.insert(bilanRecommandations).values([
        { nom: "mitigée" },
        { nom: "positive" },
        { nom: "très positive" }
    ]).onConflictDoNothing();

    console.log("Bilan recommandations seeder completed.");
}
