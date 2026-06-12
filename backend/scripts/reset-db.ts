import { config } from "dotenv";
config();

import { db } from "../src/lib/config/db";
import { sql } from "drizzle-orm";

async function resetDatabase() {
    try {
        console.log("Dropping all tables...");

        // Disable foreign key checks
        await db.execute(sql`SET session_replication_role = 'replica';`);

        // Get all table names
        const tables = await db.execute(sql`
            SELECT tablename
            FROM pg_tables
            WHERE schemaname = 'public'
        `);

        // Drop each table
        for (const { tablename } of tables.rows as any[]) {
            console.log(`Dropping table: ${tablename}`);
            await db.execute(sql.raw(`DROP TABLE IF EXISTS "${tablename}" CASCADE;`));
        }

        // Drop drizzle migrations tracking schema
        await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE;`);

        // Re-enable foreign key checks
        await db.execute(sql`SET session_replication_role = 'origin';`);

        console.log("All tables dropped successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Error resetting database:", error);
        process.exit(1);
    }
}

resetDatabase();
