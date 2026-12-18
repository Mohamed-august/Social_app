"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userFields = void 0;
const user_resolver_1 = require("./user.resolver");
exports.userFields = {
    queries: {
        me: {
            resolve: user_resolver_1.userResolver.me,
        },
    },
    mutations: {},
};
//# sourceMappingURL=user.fields.js.map