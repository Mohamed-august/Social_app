"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importStar(require("fs"));
const client_s3_1 = require("@aws-sdk/client-s3");
const nanoid_1 = require("nanoid");
const config_1 = require("../../config/config");
const error_handle_1 = require("../error.handle");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const win32_1 = require("path/win32");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
class S3Config {
    s3Client;
    constructor() {
        this.s3Client = new client_s3_1.S3Client({
            region: config_1.REGION,
            credentials: {
                accessKeyId: config_1.ACCESS_KEY_ID,
                secretAccessKey: config_1.SECRET_ACCESS_KEY,
            },
        });
    }
    ensureConfigured(bucket) {
        if (!bucket || !config_1.REGION || !config_1.ACCESS_KEY_ID || !config_1.SECRET_ACCESS_KEY) {
            throw new error_handle_1.BadRequestException("AWS S3 is not configured. Check BUCKET_NAME, REGION, ACCESS_KEY_ID, and SECRET_ACCESS_KEY in env.");
        }
    }
    buildKey(folder, file) {
        const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
        const cleanFilename = file.originalname.replace(/\s+/g, "_");
        const appPrefix = config_1.APPLICATION_NAME
            ? `${config_1.APPLICATION_NAME.replace(/^\/+|\/+$/g, "")}/`
            : "";
        return `${appPrefix}${cleanFolder}/${(0, nanoid_1.nanoid)(10)}_${cleanFilename}`;
    }
    resolveBody(file) {
        if (file.buffer) {
            return file.buffer;
        }
        if (file.path) {
            return fs_1.default.createReadStream(file.path);
        }
        throw new error_handle_1.BadRequestException("Uploaded file has neither buffer nor path");
    }
    getFileUrl(key, Bucket = config_1.BUCKET_NAME) {
        return `https://${Bucket}.s3.${config_1.REGION}.amazonaws.com/${key}`;
    }
    async UploadFile({ Bucket = config_1.BUCKET_NAME, path = "public", file, ACL, }) {
        this.ensureConfigured(Bucket);
        const Key = this.buildKey(path, file);
        const input = {
            Bucket,
            Key,
            Body: this.resolveBody(file),
            ContentType: file.mimetype,
        };
        if (ACL) {
            input.ACL = ACL;
        }
        await this.s3Client.send(new client_s3_1.PutObjectCommand(input));
        return Key;
    }
    async UploadFiles({ Bucket = config_1.BUCKET_NAME, path = "public", files, ACL, }) {
        if (!files.length) {
            return [];
        }
        const keys = [];
        for (const file of files) {
            const key = await this.UploadFile({
                Bucket,
                path,
                file,
                ACL,
            });
            keys.push(key);
        }
        return keys;
    }
    async DeleteFile({ Bucket = config_1.BUCKET_NAME, Key, }) {
        this.ensureConfigured(Bucket);
        await this.s3Client.send(new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key,
        }));
    }
    async getFile({ Bucket = config_1.BUCKET_NAME, key, }) {
        if (!key.length) {
            throw new error_handle_1.BadRequestException("key is required");
        }
        this.ensureConfigured(Bucket);
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key: key,
        });
        const response = await this.s3Client.send(command);
        if (!response.Body) {
            throw new error_handle_1.BadRequestException("file not found");
        }
        return {
            body: response.Body,
            contentType: response.ContentType,
        };
    }
    async uploadLargeFiles({ Bucket = config_1.BUCKET_NAME, path = "public", file, ACL, partSize, }) {
        this.ensureConfigured(Bucket);
        const upload = new lib_storage_1.Upload({
            client: this.s3Client,
            params: {
                Bucket,
                Key: this.buildKey(path, file),
                Body: (0, fs_1.createReadStream)(file.path),
                ContentType: file.mimetype,
                ACL,
            },
            partSize: partSize * 1024 * 1024,
        });
        upload.on("httpUploadProgress", (progress) => {
            console.log(`Uploaded ${progress.loaded} bytes out of ${progress.total} bytes`);
        });
        const result = (await upload.done()).Key;
        if (!result) {
            throw new error_handle_1.BadRequestException("file interrupted");
        }
        const rmpath = (0, win32_1.resolve)(file.path);
        (0, fs_1.rm)(rmpath, (err) => {
            console.log(rmpath);
            console.log({ err });
        });
        return result;
    }
    async createPresignedURL({ Bucket = config_1.BUCKET_NAME, path = "public", filename, ContentType, expiresIn = 30, }) {
        this.ensureConfigured(Bucket);
        const key = this.buildKey(path, {
            originalname: filename,
        });
        const command = new client_s3_1.PutObjectCommand({
            Bucket: config_1.BUCKET_NAME,
            Key: key,
            ContentType,
        });
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.s3Client, command, {
            expiresIn,
        });
        return {
            url,
            key: command.input.Key,
        };
    }
}
exports.default = new S3Config();
//# sourceMappingURL=s3.services.js.map