"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.graphqlAuthorization = exports.graphqlAuth = void 0;
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const error_handle_1 = require("../../utils/error.handle");
const graphqlAuth = async (context) => {
    if (context.user && context.jti) {
        return { user: context.user, jti: context.jti };
    }
    const authorization = context.req.headers.authorization;
    const { user, jti } = await (0, auth_middleware_1.decodeToken)({
        authorization,
        tokenType: auth_middleware_1.TokenEnum.access,
    });
    context.user = user;
    context.jti = jti;
    return { user, jti };
};
exports.graphqlAuth = graphqlAuth;
const graphqlAuthorization = async (context, ...roles) => {
    const { user, jti } = await (0, exports.graphqlAuth)(context);
    if (roles.length && (user.role === undefined || !roles.includes(user.role))) {
        throw new error_handle_1.UnAuthorizedException("Forbidden");
    }
    return { user, jti };
};
exports.graphqlAuthorization = graphqlAuthorization;
//# sourceMappingURL=auth.graphql.js.map