import { Router } from "express";
import {
    getStats,
    getDetailedStats,
} from "@/controllers/responsable/StatsController";

const StatsRoutes = Router();

StatsRoutes.get("/", getStats);

StatsRoutes.get("/detailed", getDetailedStats);

export default StatsRoutes;
