import { Router } from "express";
import { getStats } from "@/controllers/evaluateur/StatsController";

const StatsRoutes = Router();

StatsRoutes.get("/", getStats);

export default StatsRoutes;
