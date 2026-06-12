import { Request } from "express";
import { PaginationQuery } from "../schemas";

export type PaginationRequest = Request<any, any, any, PaginationQuery>;
