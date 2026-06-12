import { Router } from "express";
import { list } from "@/controllers/evaluateur/ActivityController";

const ActivityRoutes = Router();

ActivityRoutes.get("/", list);

export default ActivityRoutes;
