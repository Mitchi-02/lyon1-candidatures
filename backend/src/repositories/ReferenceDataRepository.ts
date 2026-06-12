import { db } from "@/lib/config/db";
import {
    TypesCandidatures,
    sessionStatuses,
    refusalReasons,
    categories,
    evaluations,
    universites,
    niveaux,
    bilanRecommandations,
    statuts,
} from "@/models";
import { isNull } from "drizzle-orm";

export async function getSessionTypes() {
    return await db.query.TypesCandidatures.findMany({
        where: isNull(TypesCandidatures.deleted_at),
        orderBy: (TypesCandidatures, { asc }) => [asc(TypesCandidatures.nom)],
    });
}

export async function getSessionStatuses() {
    return await db.query.sessionStatuses.findMany({
        where: isNull(sessionStatuses.deleted_at),
        orderBy: (sessionStatuses, { asc }) => [asc(sessionStatuses.nom)],
    });
}

export async function getRefusalReasons() {
    return await db.query.refusalReasons.findMany({
        where: isNull(refusalReasons.deleted_at),
        orderBy: (refusalReasons, { asc }) => [asc(refusalReasons.nom)],
    });
}

export async function getCandidatureCategories() {
    return await db.query.categories.findMany({
        where: isNull(categories.deleted_at),
        orderBy: (categories, { asc }) => [asc(categories.nom)],
    });
}

export async function getCandidatureEvaluations() {
    return await db.query.evaluations.findMany({
        where: isNull(evaluations.deleted_at),
        orderBy: (evaluations, { asc }) => [asc(evaluations.nom)],
    });
}

export async function getUniversites() {
    return await db.query.universites.findMany({
        where: isNull(universites.deleted_at),
        orderBy: (universites, { asc }) => [asc(universites.nom)],
    });
}

export async function getNiveaux() {
    return await db.query.niveaux.findMany({
        where: isNull(niveaux.deleted_at),
        orderBy: (niveaux, { asc }) => [asc(niveaux.nom)],
    });
}

export async function getBilanRecommandations() {
    return await db.query.bilanRecommandations.findMany({
        where: isNull(bilanRecommandations.deleted_at),
        orderBy: (bilanRecommandations, { asc }) => [
            asc(bilanRecommandations.nom),
        ],
    });
}

export async function getCandidatureStatuts() {
    return await db.query.statuts.findMany({
        where: isNull(statuts.deleted_at),
        orderBy: (statuts, { asc }) => [asc(statuts.nom)],
    });
}
