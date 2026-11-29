"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validation = void 0;
const error_handle_1 = require("../utils/error.handle");
const validation = (schema) => {
    return (req, res, next) => {
        const validationErrors = [];
        for (const key of Object.keys(schema)) {
            const validator = schema[key];
            if (validator) {
                const validationRes = validator.safeParse(req[key]);
                if (!validationRes.success) {
                    validationErrors.push({ [key]: validationRes.error.issues });
                }
            }
        }
        if (validationErrors.length) {
            throw new error_handle_1.BadrequestException(JSON.stringify(validationErrors));
        }
        next();
    };
};
exports.validation = validation;
//# sourceMappingURL=validation.middleware.js.map