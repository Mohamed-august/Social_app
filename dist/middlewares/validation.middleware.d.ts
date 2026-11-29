import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
type SchemaKeys = "body" | "params" | "query" | "headers";
export declare const validation: (schema: Partial<Record<SchemaKeys, ZodType>>) => (req: Request, res: Response, next: NextFunction) => void;
export {};
//# sourceMappingURL=validation.middleware.d.ts.map