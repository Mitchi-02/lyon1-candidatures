import { Router } from "express";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import { ProfilePasswordSchema, ProfileUpdateSchema } from "@/lib/schemas";
import {
    me,
    update,
    updatePasswordController,
} from "@/controllers/ProfileController";

const ProfileRoutes = Router();

ProfileRoutes.get("/", me);

ProfileRoutes.put("/", validateRequest(ProfileUpdateSchema), update);

ProfileRoutes.put(
    "/password",
    validateRequest(ProfilePasswordSchema),
    updatePasswordController,
);

export default ProfileRoutes;
