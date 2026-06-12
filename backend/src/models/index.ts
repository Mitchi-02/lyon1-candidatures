import {
    pgTable,
    serial,
    text,
    integer,
    boolean,
    date,
    timestamp,
    doublePrecision,
    varchar,
    smallint,
    primaryKey,
    json,
    type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// --- 5.2 & 5.1 Utilisateurs & Rôles ---

export const roles = pgTable("roles", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 50 }).notNull().unique(), // 'responsable', 'evaluateur', 'admin'
    created_at: timestamp("created_at").defaultNow().notNull(),
    updated_at: timestamp("updated_at").defaultNow().notNull(),
    deleted_at: timestamp("deleted_at"),
});

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 100 }).notNull(),
    prenom: varchar("prenom", { length: 100 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    role_id: integer("role_id")
        .references(() => roles.id)
        .notNull(),
    formation_id: integer("formation_id").references(
        (): AnyPgColumn => formations.id
    ), // Set when user has evaluator role
    created_at: timestamp("created_at").defaultNow().notNull(),
    updated_at: timestamp("updated_at").defaultNow().notNull(),
    deleted_at: timestamp("deleted_at"),
});

// --- Reference Tables ---

export const TypesCandidatures = pgTable("types_candidatures", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 50 }).notNull().unique(), // 'EEF', 'eCandidat'
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const bilanRecommandations = pgTable("bilan_recommandations", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 50 }).notNull().unique(), // 'mitigée', 'positive', 'très positive'
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const universites = pgTable("universites", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 255 }).notNull(),
    pays: varchar("pays", { length: 100 }),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const niveaux = pgTable("niveaux", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 50 }).notNull().unique(), // 'Bac+1', ...
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const statuts = pgTable("statuts", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 50 }).notNull().unique(), // 'en_attente', 'en_cours', 'categorisee', 'evaluee'
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const categories = pgTable("categories", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 50 }).notNull().unique(), // 'Oui++', 'Oui', 'Peut-être', 'Non'
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const evaluations = pgTable("evaluations", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 50 }).notNull().unique(), // 'Accepté', 'Refusé'
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const sessionStatuses = pgTable("session_statuses", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 50 }).notNull().unique(), // 'À venir', 'En cours', 'Terminée'
    is_default: boolean("is_default").default(false).notNull(),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const refusalReasons = pgTable("refusal_reasons", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 255 }).notNull().unique(),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

export const formations = pgTable("formations", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 255 }).notNull(),
    niveau_id: integer("niveau_id")
        .references(() => niveaux.id)
        .notNull(), // Id du niveau (integer)
    responsable_id: integer("responsable_id")
        .references(() => users.id)
        .notNull(), // FK vers Utilisateur (responsable de la formation)
    caracteristiques: text("caracteristiques").array().notNull(), // array : ['niveau_data', 'niveau_dev']
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

// --- 5.6 Sessions ---

export const sessions = pgTable("sessions", {
    id: serial("id").primaryKey(),
    nom: varchar("nom", { length: 255 }).notNull(),
    date_debut: date("date_debut").notNull(),
    date_fin: date("date_fin").notNull(),
    type_id: integer("type_id")
        .references(() => TypesCandidatures.id)
        .notNull(), // FK vers Type_Candidature
    formation_id: integer("formation_id")
        .references(() => formations.id)
        .notNull(),
    responsable_id: integer("responsable_id")
        .references(() => users.id)
        .notNull(), // FK vers Utilisateur (responsable de la session)
    status_id: integer("status_id")
        .references((): AnyPgColumn => sessionStatuses.id)
        .notNull(),
    distribution_mode: varchar("distribution_mode", { length: 20 })
        .notNull()
        .default("round_robin"), // 'round_robin', 'responsable', 'none'
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

// Table de liaison Session <-> Evaluateur (5.7) sans id, clé composite (session_id, utilisateur_id)
export const sessionEvaluateurs = pgTable(
    "session_evaluateurs",
    (t) => ({
        session_id: t
            .integer("session_id")
            .references(() => sessions.id, { onDelete: "cascade" })
            .notNull(),

        utilisateur_id: t
            .integer("utilisateur_id")
            .references(() => users.id, { onDelete: "cascade" })
            .notNull(),
    }),
    (table) => [
        primaryKey({
            name: "session_evaluateurs_pk",
            columns: [table.session_id, table.utilisateur_id],
        }),
    ]
);

// --- Upload Management Tables ---

export const uploadBatches = pgTable("upload_batches", {
    id: serial("id").primaryKey(),
    session_id: integer("session_id")
        .references(() => sessions.id)
        .notNull(),
    bordereau_filename: varchar("bordereau_filename", { length: 500 }),
    zip_filename: varchar("zip_filename", { length: 500 }),
    status: varchar("status", { length: 50 }).notNull(), // 'pending', 'processing', 'completed', 'error'
    total_candidates: integer("total_candidates"),
    processed_candidates: integer("processed_candidates"),
    duplicates_count: integer("duplicates_count"),
    missing_pdfs: integer("missing_pdfs"),
    error_message: text("error_message"),
    created_by: integer("created_by")
        .references(() => users.id)
        .notNull(),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
});

export const uploadChunks = pgTable("upload_chunks", {
    id: serial("id").primaryKey(),
    upload_id: varchar("upload_id", { length: 100 }).notNull(), // UUID for this upload session
    chunk_index: integer("chunk_index").notNull(),
    total_chunks: integer("total_chunks").notNull(),
    minio_upload_id: varchar("minio_upload_id", { length: 255 }), // MinIO multipart upload ID
    minio_etag: varchar("minio_etag", { length: 255 }), // ETag for verification
    created_at: timestamp("created_at").defaultNow(),
});

// --- 5.3 Candidats ---

export const candidats = pgTable("candidats", {
    id: serial("id").primaryKey(),
    ine: varchar("ine", { length: 20 }).notNull().unique(), // Identifiant National Étudiant
    nom: varchar("nom", { length: 100 }).notNull(),
    prenom: varchar("prenom", { length: 100 }).notNull(),
    email: varchar("email", { length: 255 }),
    age: smallint("age"),

    // Dernier diplôme
    diplome_annee: smallint("diplome_annee"),
    diplome_universite_id: integer("diplome_universite_id").references(
        () => universites.id
    ),
    diplome_formation: varchar("diplome_formation", { length: 255 }),
    diplome_niveau_id: integer("diplome_niveau_id").references(
        () => niveaux.id
    ),
    diplome_moyenne: varchar("diplome_moyenne", { length: 50 }),

    // Année en cours
    en_cesure: boolean("en_cesure").default(false),
    annee_universite_id: integer("annee_universite_id").references(
        () => universites.id
    ),
    annee_formation: varchar("annee_formation", { length: 255 }),
    annee_niveau_id: integer("annee_niveau_id").references(() => niveaux.id),

    // Recommandations & Niveaux
    bilan_recommandations_id: integer("bilan_recommandations_id").references(
        () => bilanRecommandations.id
    ),
    labelisation: varchar("labelisation", { length: 255 }),
    personne_recommandation: varchar("personne_recommandation", {
        length: 255,
    }),
    rang: varchar("rang", { length: 50 }),
    moyenne: varchar("moyenne", { length: 50 }),
    nb_absences_injustifiees: smallint("nb_absences_injustifiees"),
    niveau_langues: varchar("niveau_langues", { length: 50 }),

    // Caractéristiques (stockées en JSON)
    caracteristiques: json("caracteristiques").notNull(),

    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

// --- 5.10 Candidatures (Le lien central) ---

export const candidatures = pgTable("candidatures", {
    id: serial("id").primaryKey(),
    candidat_id: integer("candidat_id")
        .references(() => candidats.id)
        .notNull(),
    session_id: integer("session_id")
        .references(() => sessions.id)
        .notNull(),
    evaluateur_id: integer("evaluateur_id").references(() => users.id), // Peut être null au début
    statut_id: integer("statut_id")
        .references(() => statuts.id)
        .notNull(),
    categorie_id: integer("categorie_id").references(() => categories.id),
    evaluation_id: integer("evaluation_id").references(() => evaluations.id),
    refusal_reason_id: integer("refusal_reason_id").references((): AnyPgColumn => refusalReasons.id),
    bordereau: varchar("bordereau", { length: 255 }).notNull(), // bordereau d'inscription du candidat (Excel)
    pdf_path: varchar("pdf_path", { length: 500 }), // Chemin vers le fichier PDF
    id_externe: varchar("id_externe", { length: 255 }), // Identifiant externe (EEF ou eCandidat)
    type_id: integer("type_id")
        .references(() => TypesCandidatures.id)
        .notNull(), // FK vers Type_Candidature
    treated_at: timestamp("treated_at"), // Timestamp when responsable marked as treated
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow(),
    deleted_at: timestamp("deleted_at"),
});

// --- Relations (Pour faciliter les requêtes avec Drizzle Query) ---

export const usersRelations = relations(users, ({ one, many }) => ({
    role: one(roles, {
        fields: [users.role_id],
        references: [roles.id],
    }),
    sessions_evaluateur: many(sessionEvaluateurs), // Sessions où il est évaluateur
    candidatures: many(candidatures), // Candidatures qu'il doit évaluer
    sessions_responsable: many(sessions), // Sessions dont il est responsable
    formations_responsable: many(formations), // Formations dont il est responsable
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
    type: one(TypesCandidatures, {
        fields: [sessions.type_id],
        references: [TypesCandidatures.id],
    }),
    formation: one(formations, {
        fields: [sessions.formation_id],
        references: [formations.id],
    }),
    responsable: one(users, {
        fields: [sessions.responsable_id],
        references: [users.id],
    }),
    status: one(sessionStatuses, {
        fields: [sessions.status_id],
        references: [sessionStatuses.id],
    }),
    evaluateurs: many(sessionEvaluateurs),
}));

export const sessionEvaluateursRelations = relations(sessionEvaluateurs, ({ one }) => ({
    session: one(sessions, {
        fields: [sessionEvaluateurs.session_id],
        references: [sessions.id],
    }),
    evaluateur: one(users, {
        fields: [sessionEvaluateurs.utilisateur_id],
        references: [users.id],
    }),
}));

export const candidaturesRelations = relations(candidatures, ({ one }) => ({
    candidat: one(candidats, {
        fields: [candidatures.candidat_id],
        references: [candidats.id],
    }),
    session: one(sessions, {
        fields: [candidatures.session_id],
        references: [sessions.id],
    }),
    evaluateur: one(users, {
        fields: [candidatures.evaluateur_id],
        references: [users.id],
    }),
    statut: one(statuts, {
        fields: [candidatures.statut_id],
        references: [statuts.id],
    }),
    categorie: one(categories, {
        fields: [candidatures.categorie_id],
        references: [categories.id],
    }),
    evaluation: one(evaluations, {
        fields: [candidatures.evaluation_id],
        references: [evaluations.id],
    }),
    refusalReason: one(refusalReasons, {
        fields: [candidatures.refusal_reason_id],
        references: [refusalReasons.id],
    }),
    type: one(TypesCandidatures, {
        fields: [candidatures.type_id],
        references: [TypesCandidatures.id],
    }),
}));

export const candidatsRelations = relations(candidats, ({ one }) => ({
    diplome_universite: one(universites, {
        fields: [candidats.diplome_universite_id],
        references: [universites.id],
        relationName: "diplome_universite",
    }),
    diplome_niveau: one(niveaux, {
        fields: [candidats.diplome_niveau_id],
        references: [niveaux.id],
        relationName: "diplome_niveau",
    }),
    annee_universite: one(universites, {
        fields: [candidats.annee_universite_id],
        references: [universites.id],
        relationName: "annee_universite",
    }),
    annee_niveau: one(niveaux, {
        fields: [candidats.annee_niveau_id],
        references: [niveaux.id],
        relationName: "annee_niveau",
    }),
    bilan_recommandation: one(bilanRecommandations, {
        fields: [candidats.bilan_recommandations_id],
        references: [bilanRecommandations.id],
    }),
}));

// --- Table de jointure Université-Formation pour les commentaires ---

export const universiteFormationComments = pgTable(
    "universite_formation_comments",
    (t) => ({
        id: t.serial("id").primaryKey(),
        universite_id: t
            .integer("universite_id")
            .references(() => universites.id, { onDelete: "cascade" })
            .notNull(),
        formation_id: t
            .integer("formation_id")
            .references(() => formations.id, { onDelete: "cascade" })
            .notNull(),
        commentaire: t.text("commentaire").notNull(),
        created_at: t.timestamp("created_at").defaultNow(),
        updated_at: t.timestamp("updated_at").defaultNow(),
    })
);

export const universiteFormationCommentsRelations = relations(
    universiteFormationComments,
    ({ one }) => ({
        universite: one(universites, {
            fields: [universiteFormationComments.universite_id],
            references: [universites.id],
        }),
        formation: one(formations, {
            fields: [universiteFormationComments.formation_id],
            references: [formations.id],
        }),
    })
);

export const universitesRelations = relations(universites, ({ many }) => ({
    formation_comments: many(universiteFormationComments),
}));

export const formationsRelations = relations(formations, ({ one, many }) => ({
    niveau: one(niveaux, {
        fields: [formations.niveau_id],
        references: [niveaux.id],
    }),
    responsable: one(users, {
        fields: [formations.responsable_id],
        references: [users.id],
    }),
    universite_comments: many(universiteFormationComments),
}));
