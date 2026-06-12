import { CorsOptions } from "cors";
import { Express, Request, Response, urlencoded, json } from "express";
import cors from "cors";
import { readFileSync } from "fs";
import { join } from "path";
import { parse } from "yaml";
import swaggerUi from "swagger-ui-express";
import { createServer } from "http";
import ErrorHandler from "@/middlewares/ErrorHandler";
import PublicRoutes from "@/routes/PublicRoutes";
import AuthRoutes from "@/routes/AuthRoutes";
import ProfileRoutes from "@/routes/ProfileRoutes";
import ResponsableRoutes from "@/routes/responsable";
import EvaluateurRoutes from "@/routes/evaluateur";
import AdminRoutes from "@/routes/admin";
import { authenticate } from "@/middlewares/AuthMiddleware";
import { authorize } from "@/middlewares/RoleMiddleware";

export default function initServer({
    app,
    corsOptions,
}: {
    app: Express;
    corsOptions: CorsOptions;
}) {
    const openapiPath = join(process.cwd(), "openapi.yaml");
    const openapiDocument = parse(readFileSync(openapiPath, "utf-8"));

    app.use(cors(corsOptions));
    app.use(urlencoded({ extended: false }));
    app.use(json());
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));
    app.get("/openapi.yaml", (_req: Request, res: Response) =>
        res.sendFile(openapiPath),
    );

    app.use("/public", PublicRoutes);
    app.use("/auth", AuthRoutes);
    app.use("/profile", authenticate, ProfileRoutes);
    app.use(
        "/responsable",
        authenticate,
        authorize(["responsable"]),
        ResponsableRoutes,
    );
    app.use(
        "/evaluateur",
        authenticate,
        authorize(["evaluateur"]),
        EvaluateurRoutes,
    );
    app.use("/admin", authenticate, authorize(["admin"]), AdminRoutes);

    app.use(ErrorHandler);
    //app.all("*", NotFoundHandler);

    const server = createServer(app);

    return server;
}
