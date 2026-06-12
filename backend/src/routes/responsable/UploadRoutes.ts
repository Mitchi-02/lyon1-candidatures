import { Router } from "express";
import { uploadController } from "@/controllers/responsable/UploadController";

const UploadRoutes = Router();

// Chunked upload endpoints
UploadRoutes.post("/initiate", (req, res) =>
    uploadController.initiate(req, res),
);
UploadRoutes.post("/:uploadId/chunk", (req, res) =>
    uploadController.chunk(req, res),
);
UploadRoutes.post("/:uploadId/complete", (req, res) =>
    uploadController.complete(req, res),
);
UploadRoutes.post("/:uploadId/abort", (req, res) =>
    uploadController.abort(req, res),
);

// Processing endpoint
UploadRoutes.post("/process", (req, res) => uploadController.process(req, res));

// Batch history and status endpoints
UploadRoutes.get("/batches/:sessionId", (req, res) =>
    uploadController.getBatches(req, res),
);
UploadRoutes.get("/batches/:batchId/status", (req, res) =>
    uploadController.getBatchStatus(req, res),
);

export default UploadRoutes;
