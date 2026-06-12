import { db } from "../src/lib/config/db";
import { users, roles } from "../src/models";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import {
    ADMIN_ROLE,
    EVALUATEUR_ROLE,
    RESPONSABLE_ROLE,
} from "../src/lib/constants";

export default async function UserSeeder() {
    console.log(`User seeder started.`);

    const responsableRole = await db.query.roles.findFirst({
        where: eq(roles.nom, RESPONSABLE_ROLE),
    });
    const evaluateurRole = await db.query.roles.findFirst({
        where: eq(roles.nom, EVALUATEUR_ROLE),
    });
    const adminRole = await db.query.roles.findFirst({
        where: eq(roles.nom, ADMIN_ROLE),
    });

    if (!responsableRole || !evaluateurRole || !adminRole) {
        throw new Error("Roles not found. Run RoleSeeder first.");
    }

    const password = await bcrypt.hash("password", 10);

    await db
        .insert(users)
        .values([
            {
                nom: "Responsable",
                prenom: "Responsable",
                email: "responsable@univ-lyon1.fr",
                password: password,
                role_id: responsableRole.id,
            },
            {
                nom: "Prof",
                prenom: "Evaluateur",
                email: "prof@univ-lyon1.fr",
                password: password,
                role_id: evaluateurRole.id,
            },
            {
                nom: "Admin",
                prenom: "Admin",
                email: "admin@univ-lyon1.fr",
                password: password,
                role_id: adminRole.id,
            },
        ])
        .onConflictDoNothing();

    console.log(`Users seeded.`);
}
