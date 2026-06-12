import {
    UserRecordWithRole,
    UserWithRoleJoin,
    CandidatureWithRelations,
    CandidatRecord,
    CandidatWithRelations,
} from "@/models/types";
import { getFileUrl } from "@/lib/storage";

export function UserResource(user: UserRecordWithRole | UserWithRoleJoin) {
    if ("users" in user) {
        return {
            id: user.users.id,
            nom: user.users.nom,
            prenom: user.users.prenom,
            email: user.users.email,
            role: user.roles,
            created_at: user.users.created_at,
            updated_at: user.users.updated_at,
        };
    }
    return {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
        updated_at: user.updated_at,
    };
}

import type { SessionRecord, SessionStatusRecord, TypeCandidatureRecord, UserRecord } from "@/models/types";

type SessionWithRelations = SessionRecord & {
    type?: TypeCandidatureRecord | null;
    status?: SessionStatusRecord | null;
    formation?: { id: number; nom: string } | null;
    responsable?: UserRecord | null;
    evaluateurs?: Array<{
        evaluateur: UserRecord;
    }>;
};

export function SessionResource(session: SessionWithRelations) {
    return {
        id: session.id,
        nom: session.nom,
        date_debut: session.date_debut,
        date_fin: session.date_fin,
        type: session.type
            ? {
                  id: session.type.id,
                  nom: session.type.nom,
              }
            : null,
        status: session.status
            ? {
                  id: session.status.id,
                  nom: session.status.nom,
              }
            : null,
        formation: session.formation
            ? {
                  id: session.formation.id,
                  nom: session.formation.nom,
              }
            : null,
        responsable: session.responsable
            ? {
                  id: session.responsable.id,
                  nom: session.responsable.nom,
                  prenom: session.responsable.prenom,
                  email: session.responsable.email,
              }
            : null,
        evaluateurs: session.evaluateurs
            ? session.evaluateurs.map((se) => ({
                  id: se.evaluateur.id,
                  nom: se.evaluateur.nom,
                  prenom: se.evaluateur.prenom,
                  email: se.evaluateur.email,
              }))
            : [],
        created_at: session.created_at,
        updated_at: session.updated_at,
    };
}

export function CandidatResource(candidat: CandidatRecord | CandidatWithRelations) {
    const base = {
        id: candidat.id,
        ine: candidat.ine,
        nom: candidat.nom,
        prenom: candidat.prenom,
        email: candidat.email,
        age: candidat.age,
        diplome_annee: candidat.diplome_annee,
        diplome_universite_id: candidat.diplome_universite_id,
        diplome_formation: candidat.diplome_formation,
        diplome_niveau_id: candidat.diplome_niveau_id,
        diplome_moyenne: candidat.diplome_moyenne,
        en_cesure: candidat.en_cesure,
        annee_universite_id: candidat.annee_universite_id,
        annee_formation: candidat.annee_formation,
        annee_niveau_id: candidat.annee_niveau_id,
        bilan_recommandations_id: candidat.bilan_recommandations_id,
        labelisation: candidat.labelisation,
        personne_recommandation: candidat.personne_recommandation,
        rang: candidat.rang,
        moyenne: candidat.moyenne,
        nb_absences_injustifiees: candidat.nb_absences_injustifiees,
        niveau_langues: candidat.niveau_langues,
        caracteristiques: candidat.caracteristiques,
        created_at: candidat.created_at,
        updated_at: candidat.updated_at,
    };

    // Include resolved relations if available
    const withRelations = candidat as CandidatWithRelations;
    return {
        ...base,
        diplome_universite: withRelations.diplome_universite
            ? { id: withRelations.diplome_universite.id, nom: withRelations.diplome_universite.nom, pays: withRelations.diplome_universite.pays }
            : null,
        diplome_niveau: withRelations.diplome_niveau
            ? { id: withRelations.diplome_niveau.id, nom: withRelations.diplome_niveau.nom }
            : null,
        annee_universite: withRelations.annee_universite
            ? { id: withRelations.annee_universite.id, nom: withRelations.annee_universite.nom, pays: withRelations.annee_universite.pays }
            : null,
        annee_niveau: withRelations.annee_niveau
            ? { id: withRelations.annee_niveau.id, nom: withRelations.annee_niveau.nom }
            : null,
        bilan_recommandation: withRelations.bilan_recommandation
            ? { id: withRelations.bilan_recommandation.id, nom: withRelations.bilan_recommandation.nom }
            : null,
    };
}

export async function CandidatureResource(candidature: CandidatureWithRelations) {
    const pdfUrl = candidature.pdf_path
        ? await getFileUrl(candidature.pdf_path)
        : null;

    return {
        id: candidature.id,
        candidat: CandidatResource(candidature.candidat),
        session: {
            id: candidature.session.id,
            nom: candidature.session.nom,
            date_debut: candidature.session.date_debut,
            date_fin: candidature.session.date_fin,
        },
        evaluateur: candidature.evaluateur
            ? {
                  id: candidature.evaluateur.id,
                  nom: candidature.evaluateur.nom,
                  prenom: candidature.evaluateur.prenom,
                  email: candidature.evaluateur.email,
              }
            : null,
        statut: candidature.statut,
        categorie: candidature.categorie,
        evaluation: candidature.evaluation,
        type: candidature.type,
        bordereau: candidature.bordereau,
        pdf_path: candidature.pdf_path,
        pdf_url: pdfUrl,
        id_externe: candidature.id_externe,
        treated_at: candidature.treated_at,
        created_at: candidature.created_at,
        updated_at: candidature.updated_at,
    };
}

type CandidatureListItem = {
    id: number;
    candidat?: { id: number; ine: string | null; nom: string; prenom: string; email: string | null } | null;
    session?: { id: number; nom: string } | null;
    evaluateur?: { id: number; nom: string; prenom: string } | null;
    statut: { id: number; nom: string } | null;
    categorie: { id: number; nom: string } | null;
    evaluation: { id: number; nom: string } | null;
    type: { id: number; nom: string };
    bordereau: string;
    id_externe: string | null;
    treated_at?: Date | null;
    created_at: Date | null;
    updated_at: Date | null;
};

export function CandidatureListResource(candidature: CandidatureListItem) {
    return {
        id: candidature.id,
        candidat: candidature.candidat
            ? {
                  id: candidature.candidat.id,
                  ine: candidature.candidat.ine,
                  nom: candidature.candidat.nom,
                  prenom: candidature.candidat.prenom,
                  email: candidature.candidat.email,
              }
            : null,
        session: candidature.session
            ? {
                  id: candidature.session.id,
                  nom: candidature.session.nom,
              }
            : null,
        evaluateur: candidature.evaluateur
            ? {
                  id: candidature.evaluateur.id,
                  nom: candidature.evaluateur.nom,
                  prenom: candidature.evaluateur.prenom,
              }
            : null,
        statut: candidature.statut,
        categorie: candidature.categorie,
        evaluation: candidature.evaluation,
        type: candidature.type,
        bordereau: candidature.bordereau,
        id_externe: candidature.id_externe,
        treated_at: candidature.treated_at,
        created_at: candidature.created_at,
        updated_at: candidature.updated_at,
    };
}
