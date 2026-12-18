import { decodeToken, TokenEnum } from "../../middlewares/auth.middleware";
import type { RoleEnum } from "../../modules/user/user.types";
import { UnAuthorizedException } from "../../utils/error.handle";
import type { GraphQLContext } from "../context";

export const graphqlAuth = async (context: GraphQLContext) => {
    if (context.user && context.jti) {
        return { user: context.user, jti: context.jti };
    }

    const authorization = context.req.headers.authorization;
    const { user, jti } = await decodeToken({
        authorization,
        tokenType: TokenEnum.access,
    });

    context.user = user;
    context.jti = jti;

    return { user, jti };
};

export const graphqlAuthorization = async (
    context: GraphQLContext,
    ...roles: RoleEnum[]
) => {
    const { user, jti } = await graphqlAuth(context);

    if (roles.length && (user.role === undefined || !roles.includes(user.role))) {
        throw new UnAuthorizedException("Forbidden");
    }

    return { user, jti };
};
