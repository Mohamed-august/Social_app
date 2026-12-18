"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userResolver = void 0;
const auth_graphql_1 = require("../../../graphql/middlewares/auth.graphql");
exports.userResolver = {
    me: async (_parent, _args, context) => {
        const { user } = await (0, auth_graphql_1.graphqlAuth)(context);
        return user;
    },
};
//# sourceMappingURL=user.resolver.js.map