import { Router } from "express";
import * as UsersController from "@/controllers/admin/UsersController";
import { validateRequest } from "@/middlewares/ValidationMiddleware";
import { usersPaginationQuerySchema } from "@/lib/schemas";

const router = Router();

// All user management endpoints require admin role
router.get(
    "/",
    validateRequest(usersPaginationQuerySchema, "query"),
    UsersController.list,
);
router.get("/:id", UsersController.get);
router.post("/", UsersController.create);
router.put("/:id", UsersController.update);
router.delete("/:id", UsersController.remove);

export default router;
