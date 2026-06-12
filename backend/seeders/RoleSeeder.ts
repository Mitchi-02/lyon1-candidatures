import { db } from "../src/lib/config/db";
import { roles } from "../src/models";
import {
    ADMIN_ROLE,
    EVALUATEUR_ROLE,
    RESPONSABLE_ROLE,
} from "../src/lib/constants";

export default async function RoleSeeder() {
    console.log("Roles seeder started.");

    await db
        .insert(roles)
        .values([
            { nom: RESPONSABLE_ROLE },
            { nom: EVALUATEUR_ROLE },
            { nom: ADMIN_ROLE },
        ])
        .onConflictDoNothing();

    console.log("Roles seeder completed.");
}
