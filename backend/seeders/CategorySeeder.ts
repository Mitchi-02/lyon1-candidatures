import { db } from "../src/lib/config/db";
import { categories } from "../src/models";

export default async function CategorySeeder() {
    console.log("Categories seeder started.");

    await db
        .insert(categories)
        .values([
            { nom: "Oui++" },
            { nom: "Oui" },
            { nom: "Peut-être" },
            { nom: "Non" },
            { nom: "Hors profil" },
        ])
        .onConflictDoNothing();

    console.log("Categories seeder completed.");
}
