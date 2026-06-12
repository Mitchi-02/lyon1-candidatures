import { Router } from "express";
import * as RolesController from "@/controllers/admin/RolesController";

const RolesRoutes = Router();

RolesRoutes.get("/", RolesController.list);

export default RolesRoutes;
