import { config } from "dotenv";
config();

import RoleSeeder from "./RoleSeeder";
import NiveauSeeder from "./NiveauSeeder";
import TypeCandidatureSeeder from "./TypeCandidatureSeeder";
import BilanRecommandationsSeeder from "./BilanRecommandationSeeder";
import StatutsSeeder from "./StatutsSeeder";
import SessionStatusesSeeder from "./SessionStatusesSeeder";
import RefusalReasonsSeeder from "./RefusalReasonsSeeder";
import CategorySeeder from "./CategorySeeder";
import EvaluationSeeder from "./EvaluationSeeder";
import UserSeeder from "./UserSeeder";
import FormationsSeeder from "./FormationSeeder";
import SessionSeeder from "./SessionSeeder";
import CandidatureSeeder from "./CandidatureSeeder";
import UniversiteSeeder from "./UniversiteSeeder";

async function main(seeders: (() => Promise<void>)[]) {
    console.log("Database connected.");

    for (const seeder of seeders) {
        await seeder();
    }

    console.log("Database disconnected.");
    process.exit(0);
}

if (process.env.NODE_ENV !== "production") {
    main([
        RoleSeeder,
        NiveauSeeder,
        TypeCandidatureSeeder,
        BilanRecommandationsSeeder,
        StatutsSeeder,
        SessionStatusesSeeder,
        RefusalReasonsSeeder,
        CategorySeeder,
        EvaluationSeeder,
        UniversiteSeeder,
        UserSeeder,
        FormationsSeeder,
        SessionSeeder,
        CandidatureSeeder,
    ]);
}
