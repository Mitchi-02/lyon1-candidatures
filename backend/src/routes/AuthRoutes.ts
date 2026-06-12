import { Router } from "express";
import * as AuthController from "@/controllers/AuthController";

import { validateRequest } from "@/middlewares/ValidationMiddleware";
import { AuthSchema } from "@/lib/schemas";

const AuthRoutes = Router();

AuthRoutes.post("/", validateRequest(AuthSchema), AuthController.authenticate);

export default AuthRoutes;
