import { db } from "../src/lib/config/db";
import { universites } from "../src/models";

const universitesList = [
    { nom: "Université Claude Bernard Lyon 1", pays: "France" },
    { nom: "Université Lumière Lyon 2", pays: "France" },
    { nom: "Université Jean Moulin Lyon 3", pays: "France" },
    { nom: "INSA Lyon", pays: "France" },
    { nom: "École Centrale de Lyon", pays: "France" },
    { nom: "Université Paris-Saclay", pays: "France" },
    { nom: "Sorbonne Université", pays: "France" },
    { nom: "Université de Montréal", pays: "Canada" },
    { nom: "McGill University", pays: "Canada" },
    { nom: "Université de Genève", pays: "Suisse" },
    { nom: "EPFL", pays: "Suisse" },
    { nom: "Université Libre de Bruxelles", pays: "Belgique" },
    { nom: "TU Munich", pays: "Allemagne" },
    { nom: "Université Mohammed V de Rabat", pays: "Maroc" },
    { nom: "Université de Tunis", pays: "Tunisie" },
];

export default async function UniversiteSeeder() {
    console.log("Universites seeder started.");

    await db
        .insert(universites)
        .values(universitesList)
        .onConflictDoNothing();

    console.log("Universites seeder completed.");
}
