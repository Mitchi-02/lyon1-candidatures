CREATE TABLE "types_candidatures" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "types_candidatures_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "bilan_recommandations" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "bilan_recommandations_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "candidats" (
	"id" serial PRIMARY KEY NOT NULL,
	"ine" varchar(20) NOT NULL,
	"nom" varchar(100) NOT NULL,
	"prenom" varchar(100) NOT NULL,
	"email" varchar(255),
	"age" smallint,
	"diplome_annee" smallint,
	"diplome_universite_id" integer,
	"diplome_formation" varchar(255),
	"diplome_niveau_id" integer,
	"diplome_moyenne" varchar(50),
	"en_cesure" boolean DEFAULT false,
	"annee_universite_id" integer,
	"annee_formation" varchar(255),
	"annee_niveau_id" integer,
	"bilan_recommandations_id" integer,
	"labelisation" varchar(255),
	"personne_recommandation" varchar(255),
	"rang" varchar(50),
	"moyenne" varchar(50),
	"nb_absences_injustifiees" smallint,
	"niveau_langues" varchar(50),
	"caracteristiques" json NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "candidats_ine_unique" UNIQUE("ine")
);
--> statement-breakpoint
CREATE TABLE "candidatures" (
	"id" serial PRIMARY KEY NOT NULL,
	"candidat_id" integer NOT NULL,
	"session_id" integer NOT NULL,
	"evaluateur_id" integer,
	"statut_id" integer NOT NULL,
	"categorie_id" integer,
	"evaluation_id" integer,
	"refusal_reason_id" integer,
	"bordereau" varchar(255) NOT NULL,
	"pdf_path" varchar(500),
	"id_externe" varchar(255),
	"type_id" integer NOT NULL,
	"treated_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "categories_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "evaluations" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "evaluations_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "formations" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(255) NOT NULL,
	"niveau_id" integer NOT NULL,
	"responsable_id" integer NOT NULL,
	"caracteristiques" text[] NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "niveaux" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "niveaux_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "refusal_reasons" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "refusal_reasons_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "roles_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "session_evaluateurs" (
	"session_id" integer NOT NULL,
	"utilisateur_id" integer NOT NULL,
	CONSTRAINT "session_evaluateurs_pk" PRIMARY KEY("session_id","utilisateur_id")
);
--> statement-breakpoint
CREATE TABLE "session_statuses" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(50) NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "session_statuses_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(255) NOT NULL,
	"date_debut" date NOT NULL,
	"date_fin" date NOT NULL,
	"type_id" integer NOT NULL,
	"formation_id" integer NOT NULL,
	"responsable_id" integer NOT NULL,
	"status_id" integer NOT NULL,
	"distribution_mode" varchar(20) DEFAULT 'round_robin' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "statuts" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp,
	CONSTRAINT "statuts_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
CREATE TABLE "universite_formation_comments" (
	"id" serial PRIMARY KEY NOT NULL,
	"universite_id" integer NOT NULL,
	"formation_id" integer NOT NULL,
	"commentaire" text NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "universites" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(255) NOT NULL,
	"pays" varchar(100),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "upload_batches" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_id" integer NOT NULL,
	"bordereau_filename" varchar(500),
	"zip_filename" varchar(500),
	"status" varchar(50) NOT NULL,
	"total_candidates" integer,
	"processed_candidates" integer,
	"duplicates_count" integer,
	"missing_pdfs" integer,
	"error_message" text,
	"created_by" integer NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "upload_chunks" (
	"id" serial PRIMARY KEY NOT NULL,
	"upload_id" varchar(100) NOT NULL,
	"chunk_index" integer NOT NULL,
	"total_chunks" integer NOT NULL,
	"minio_upload_id" varchar(255),
	"minio_etag" varchar(255),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" varchar(100) NOT NULL,
	"prenom" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	"role_id" integer NOT NULL,
	"formation_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_diplome_universite_id_universites_id_fk" FOREIGN KEY ("diplome_universite_id") REFERENCES "public"."universites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_diplome_niveau_id_niveaux_id_fk" FOREIGN KEY ("diplome_niveau_id") REFERENCES "public"."niveaux"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_annee_universite_id_universites_id_fk" FOREIGN KEY ("annee_universite_id") REFERENCES "public"."universites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_annee_niveau_id_niveaux_id_fk" FOREIGN KEY ("annee_niveau_id") REFERENCES "public"."niveaux"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidats" ADD CONSTRAINT "candidats_bilan_recommandations_id_bilan_recommandations_id_fk" FOREIGN KEY ("bilan_recommandations_id") REFERENCES "public"."bilan_recommandations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_candidat_id_candidats_id_fk" FOREIGN KEY ("candidat_id") REFERENCES "public"."candidats"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_evaluateur_id_users_id_fk" FOREIGN KEY ("evaluateur_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_statut_id_statuts_id_fk" FOREIGN KEY ("statut_id") REFERENCES "public"."statuts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_categorie_id_categories_id_fk" FOREIGN KEY ("categorie_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_evaluation_id_evaluations_id_fk" FOREIGN KEY ("evaluation_id") REFERENCES "public"."evaluations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_refusal_reason_id_refusal_reasons_id_fk" FOREIGN KEY ("refusal_reason_id") REFERENCES "public"."refusal_reasons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "candidatures" ADD CONSTRAINT "candidatures_type_id_types_candidatures_id_fk" FOREIGN KEY ("type_id") REFERENCES "public"."types_candidatures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "formations" ADD CONSTRAINT "formations_niveau_id_niveaux_id_fk" FOREIGN KEY ("niveau_id") REFERENCES "public"."niveaux"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "formations" ADD CONSTRAINT "formations_responsable_id_users_id_fk" FOREIGN KEY ("responsable_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session_evaluateurs" ADD CONSTRAINT "session_evaluateurs_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session_evaluateurs" ADD CONSTRAINT "session_evaluateurs_utilisateur_id_users_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_type_id_types_candidatures_id_fk" FOREIGN KEY ("type_id") REFERENCES "public"."types_candidatures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_formation_id_formations_id_fk" FOREIGN KEY ("formation_id") REFERENCES "public"."formations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_responsable_id_users_id_fk" FOREIGN KEY ("responsable_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_status_id_session_statuses_id_fk" FOREIGN KEY ("status_id") REFERENCES "public"."session_statuses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "universite_formation_comments" ADD CONSTRAINT "universite_formation_comments_universite_id_universites_id_fk" FOREIGN KEY ("universite_id") REFERENCES "public"."universites"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "universite_formation_comments" ADD CONSTRAINT "universite_formation_comments_formation_id_formations_id_fk" FOREIGN KEY ("formation_id") REFERENCES "public"."formations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "upload_batches" ADD CONSTRAINT "upload_batches_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "upload_batches" ADD CONSTRAINT "upload_batches_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_formation_id_formations_id_fk" FOREIGN KEY ("formation_id") REFERENCES "public"."formations"("id") ON DELETE no action ON UPDATE no action;