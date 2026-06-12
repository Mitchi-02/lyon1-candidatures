import { Router } from "express";
import TypesCandidaturesRoutes from "./TypesCandidaturesRoutes";
import BilanRecommandationsRoutes from "./BilanRecommandationsRoutes";
import UniversitesRoutes from "./UniversitesRoutes";
import NiveauxRoutes from "./NiveauxRoutes";
import StatutsRoutes from "./StatutsRoutes";
import SessionStatusesRoutes from "./SessionStatusesRoutes";
import RefusalReasonsRoutes from "./RefusalReasonsRoutes";
import CategoriesRoutes from "./CategoriesRoutes";
import EvaluationsRoutes from "./EvaluationsRoutes";
import FormationsRoutes from "./FormationsRoutes";
import UsersRoutes from "./UsersRoutes";
import RolesRoutes from "./RolesRoutes";
import SessionsRoutes from "./SessionsRoutes";

const AdminRoutes = Router();

AdminRoutes.use("/types-candidatures", TypesCandidaturesRoutes);
AdminRoutes.use("/bilan-recommandations", BilanRecommandationsRoutes);
AdminRoutes.use("/universites", UniversitesRoutes);
AdminRoutes.use("/niveaux", NiveauxRoutes);
AdminRoutes.use("/statuts", StatutsRoutes);
AdminRoutes.use("/session-statuses", SessionStatusesRoutes);
AdminRoutes.use("/refusal-reasons", RefusalReasonsRoutes);
AdminRoutes.use("/categories", CategoriesRoutes);
AdminRoutes.use("/evaluations", EvaluationsRoutes);
AdminRoutes.use("/formations", FormationsRoutes);
AdminRoutes.use("/users", UsersRoutes);
AdminRoutes.use("/roles", RolesRoutes);
AdminRoutes.use("/sessions", SessionsRoutes);

export default AdminRoutes;
