import { ObjectCannedACL } from "@aws-sdk/client-s3";
export interface S3UploadParams {
    Bucket?: string;
    path?: string;
    file: Express.Multer.File;
    ACL?: ObjectCannedACL | undefined;
}
export interface S3UploadManyParams {
    Bucket?: string;
    path?: string;
    files: Express.Multer.File[];
    ACL?: ObjectCannedACL | undefined;
}
export interface S3GetParams {
    Bucket?: string;
    key: string;
}
export interface S3UploadLargeParams {
    Bucket?: string;
    path?: string;
    file: Express.Multer.File;
    ACL?: ObjectCannedACL | undefined;
    partSize: number;
    key?: string;
}
export interface S3PresignedURLParams {
    Bucket?: string;
    path?: string;
    filename: string;
    ContentType: string;
    expiresIn?: number;
}
declare class S3Config {
    private s3Client;
    constructor();
    private ensureConfigured;
    private buildKey;
    private resolveBody;
    getFileUrl(key: string, Bucket?: string): string;
    UploadFile({ Bucket, path, file, ACL, }: S3UploadParams): Promise<string>;
    UploadFiles({ Bucket, path, files, ACL, }: S3UploadManyParams): Promise<string[]>;
    DeleteFile({ Bucket, Key, }: {
        Bucket?: string;
        Key: string;
    }): Promise<void>;
    getFile({ Bucket, key, }: {
        Bucket?: string;
        key: string;
    }): Promise<{
        body: NodeJS.ReadableStream;
        contentType: string | undefined;
    }>;
    uploadLargeFiles({ Bucket, path, file, ACL, partSize, }: S3UploadLargeParams): Promise<string>;
    createPresignedURL({ Bucket, path, filename, ContentType, expiresIn, }: S3PresignedURLParams): Promise<{
        url: string;
        key: string | undefined;
    }>;
}
declare const _default: S3Config;
export default _default;
//# sourceMappingURL=s3.services.d.ts.map