import type { Request, Response } from "express";
import type { HUser } from "../modules/user/user.types";

export interface GraphQLContext {
    req: Request;
    res: Response;
    user?: HUser | undefined;
    jti?: string | undefined;
}

export const createGraphQLContext = ({
    req,
    res,
}: {
    req: Request;
    res: Response;
}): GraphQLContext => {
    return {
        req,
        res,
        user: req.user,
        jti: req.jti,
    };
};
