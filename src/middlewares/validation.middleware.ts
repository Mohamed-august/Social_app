import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { BadrequestException } from "../utils/error.handle";

type SchemaKeys = "body" | "params" | "query" | "headers";

export const validation = (schema: Partial<Record<SchemaKeys, ZodType>>) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const validationErrors: any[] = [];
        for (const key of Object.keys(schema) as SchemaKeys[]) {
            const validator = schema[key];
            if (validator) {
                const validationRes = validator.safeParse(req[key]);
                if (!validationRes.success) {
                    validationErrors.push({ [key]: validationRes.error.issues });
                }
            }
        }

        if (validationErrors.length) {
            throw new BadrequestException(JSON.stringify(validationErrors));
        }
        next();
    };
};
