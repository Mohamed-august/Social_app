"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileCheck = void 0;
const uploadFile_1 = require("./uploadFile");
const file_type_1 = require("file-type");
const error_handle_1 = require("../error.handle");
const fileCheck = (storageType = uploadFile_1.StorageTypeEnum.HARD) => {
    return async (req, res, next) => {
        const file = req.file;
        const { mimetype } = file;
        const data = await (0, file_type_1.fileTypeFromBuffer)(file.buffer);
        if (!data) {
            throw new error_handle_1.BadRequestException("file type not included");
        }
        const mimeType = data.mime;
        if (!uploadFile_1.imageMimeTypes.includes(mimeType)) {
            throw new error_handle_1.BadRequestException("file type not included");
        }
        next();
    };
};
exports.fileCheck = fileCheck;
//# sourceMappingURL=fileCheck.js.map