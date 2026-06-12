import { Router } from "express";
import { list } from "@/controllers/responsable/ActivityController";

const ActivityRoutes = Router();

ActivityRoutes.get("/", list);

export default ActivityRoutes;
