import { Response, Request, NextFunction } from "express";
import GlobalError from "@/lib/GlobalError";

export default function ErrorHandler(
    err: GlobalError,
    _: Request,
    res: Response,
    __: NextFunction
) {
    return res.status(err.status || 500).json({
        message: err.message,
        errors: err.errors || null,
    });
}
