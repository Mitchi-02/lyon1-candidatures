import { Response } from "express";
import * as ReferenceDataRepository from "@/repositories/ReferenceDataRepository";

export async function getSessionTypes(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getSessionTypes();
    return res.status(200).json({ data });
}

export async function getSessionStatuses(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getSessionStatuses();
    return res.status(200).json({ data });
}

export async function getRefusalReasons(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getRefusalReasons();
    return res.status(200).json({ data });
}

export async function getCandidatureCategories(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getCandidatureCategories();
    return res.status(200).json({ data });
}

export async function getCandidatureEvaluations(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getCandidatureEvaluations();
    return res.status(200).json({ data });
}

export async function getUniversites(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getUniversites();
    return res.status(200).json({ data });
}

export async function getNiveaux(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getNiveaux();
    return res.status(200).json({ data });
}

export async function getBilanRecommandations(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getBilanRecommandations();
    return res.status(200).json({ data });
}

export async function getCandidatureStatuts(_req: unknown, res: Response) {
    const data = await ReferenceDataRepository.getCandidatureStatuts();
    return res.status(200).json({ data });
}
