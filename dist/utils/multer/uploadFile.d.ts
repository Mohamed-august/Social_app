import multer from "multer";
export declare enum StorageTypeEnum {
    HARD = 0,
    MEMORY = 1
}
export interface UploadFileOptions {
    dest?: string;
    storageType?: StorageTypeEnum;
    maxFileSizeMB?: number;
    allowedMimeTypes?: string[];
}
export declare const imageMimeTypes: string[];
export declare const uploadFile: ({ dest, storageType, maxFileSizeMB, allowedMimeTypes, }?: UploadFileOptions) => multer.Multer;
//# sourceMappingURL=uploadFile.d.ts.map