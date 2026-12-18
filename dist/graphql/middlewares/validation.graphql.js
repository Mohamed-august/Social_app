"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.graphqlValidation = void 0;
const error_handle_1 = require("../../utils/error.handle");
const graphqlValidation = (schema, args) => {
    const validationRes = schema.safeParse(args);
    if (!validationRes.success) {
        throw new error_handle_1.BadRequestException(JSON.stringify(validationRes.error.issues));
    }
    return validationRes.data;
};
exports.graphqlValidation = graphqlValidation;
//# sourceMappingURL=validation.graphql.js.map