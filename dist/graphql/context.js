"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createGraphQLContext = void 0;
const createGraphQLContext = ({ req, res, }) => {
    return {
        req,
        res,
        user: req.user,
        jti: req.jti,
    };
};
exports.createGraphQLContext = createGraphQLContext;
//# sourceMappingURL=context.js.map