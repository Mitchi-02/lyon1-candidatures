import { db } from "../src/lib/config/db";
import { sessionStatuses } from "../src/models";

export default async function SessionStatusesSeeder() {
    console.log("Session statuses seeder started.");

    await db
        .insert(sessionStatuses)
        .values([
            { nom: "À venir", is_default: true },
            { nom: "En cours", is_default: false },
            { nom: "Terminée", is_default: false },
        ])
        .onConflictDoNothing();

    console.log("Session statuses seeder completed.");
}
