"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileCheck = void 0;
const uploadFile_1 = require("./uploadFile");
const file_type_1 = require("file-type");
const error_handle_1 = require("../error.handle");
const fileCheck = () => {
    return async (req, res, next) => {
        // Support both upload.single() (req.file) and upload.fields()/array() (req.files)
        const files = [];
        if (req.file)
            files.push(req.file);
        if (Array.isArray(req.files)) {
            files.push(...req.files);
        }
        else if (req.files) {
            for (const list of Object.values(req.files))
                files.push(...list);
        }
        if (!files.length) {
            throw new error_handle_1.BadRequestException("file is required");
        }
        for (const file of files) {
            const data = file.buffer
                ? await (0, file_type_1.fileTypeFromBuffer)(file.buffer)
                : file.path
                    ? await (0, file_type_1.fileTypeFromFile)(file.path)
                    : undefined;
            if (!data || !uploadFile_1.imageMimeTypes.includes(data.mime)) {
                throw new error_handle_1.BadRequestException("file type not included");
            }
        }
        next();
    };
};
exports.fileCheck = fileCheck;
//# sourceMappingURL=fileCheck.js.map