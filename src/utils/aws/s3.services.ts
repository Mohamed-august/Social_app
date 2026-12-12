import fs, { createReadStream, rm, rmdir } from "fs";

import {
    DeleteObjectCommand,
    GetObjectCommand,
    ObjectCannedACL,
    PutObjectCommand,
    type PutObjectCommandInput,
    S3Client,
} from "@aws-sdk/client-s3";

import { nanoid } from "nanoid";
import {
    ACCESS_KEY_ID,
    APPLICATION_NAME,
    BUCKET_NAME,
    REGION,
    SECRET_ACCESS_KEY,
} from "../../config/config";

import { BadrequestException } from "../error.handle";
import { Upload } from "@aws-sdk/lib-storage";
import { resolve } from "path/win32";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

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

export interface S3GetParams
{
    Bucket?:string,
    key:string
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

class S3Config {
    private s3Client: S3Client;

    constructor() {
        this.s3Client = new S3Client({
            region: REGION,
            credentials: {
                accessKeyId: ACCESS_KEY_ID,
                secretAccessKey: SECRET_ACCESS_KEY,
            },
        });
    }

    private ensureConfigured(bucket: string): void {
        if (!bucket || !REGION || !ACCESS_KEY_ID || !SECRET_ACCESS_KEY) {
            throw new BadrequestException(
                "AWS S3 is not configured. Check BUCKET_NAME, REGION, ACCESS_KEY_ID, and SECRET_ACCESS_KEY in env."
            );
        }
    }

    private buildKey(folder: string, file: Express.Multer.File): string {
        const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
        const cleanFilename = file.originalname.replace(/\s+/g, "_");
        const appPrefix = APPLICATION_NAME ? `${APPLICATION_NAME.replace(/^\/+|\/+$/g, "")}/` : "";
        return `${appPrefix}${cleanFolder}/${nanoid(10)}_${cleanFilename}`;
    }

    private resolveBody(file: Express.Multer.File): NonNullable<PutObjectCommandInput["Body"]> {
        if (file.buffer) {
            return file.buffer;
        }
        if (file.path) {
            return fs.createReadStream(file.path);
        }
        throw new BadrequestException("Uploaded file has neither buffer nor path");
    }

    getFileUrl(key: string, Bucket: string = BUCKET_NAME): string {
        return `https://${Bucket}.s3.${REGION}.amazonaws.com/${key}`;
    }

    async UploadFile({
        Bucket = BUCKET_NAME,
        path = "public",
        file,
        ACL,
    }: S3UploadParams) {
        this.ensureConfigured(Bucket);

        const Key = this.buildKey(path, file);
        const input: PutObjectCommandInput = {
            Bucket,
            Key,
            Body: this.resolveBody(file),
            ContentType: file.mimetype,
        };

        if (ACL) {
            input.ACL = ACL;
        }

        await this.s3Client.send(new PutObjectCommand(input));
        return Key;
    }

    async UploadFiles({
        Bucket = BUCKET_NAME,
        path = "public",
        files,
        ACL,
    }: S3UploadManyParams) {
        if (!files.length) {
            return [];
        }

        const keys: string[] = [];
        for (const file of files) {
            const key = await this.UploadFile({
                Bucket,
                path,
                file,
                ACL
            });
            keys.push(key);
        }
        return keys;
    }

    async DeleteFile({
        Bucket = BUCKET_NAME,
        Key,
    }: {
        Bucket?: string;
        Key: string;
    }) {
        this.ensureConfigured(Bucket);
        await this.s3Client.send(
            new DeleteObjectCommand({
                Bucket,
                Key,
            })
        );
    }
    async getFile({
        Bucket = BUCKET_NAME,
        key,
    }: {
        Bucket?: string;
        key: string;
    }) {
        if (!key.length) {
            throw new BadrequestException("key is required");
        }
        this.ensureConfigured(Bucket);
        const command = new GetObjectCommand({
            Bucket,
            Key: key,
        });
        const response = await this.s3Client.send(command);
        if (!response.Body) {
            throw new BadrequestException("file not found");
        }
        return {
            body: response.Body as NodeJS.ReadableStream,
            contentType: response.ContentType,
        };
    }

    async uploadLargeFiles({
        Bucket = BUCKET_NAME,
        path = "public",
        file,
        ACL,
        partSize
    }:S3UploadLargeParams) {
        this.ensureConfigured(Bucket);
        const upload=new Upload({
            client:this.s3Client,
            params:{
                Bucket,
                Key:this.buildKey(path,file),
                Body:createReadStream(file.path),
                ContentType:file.mimetype,
                ACL
            },
            partSize:partSize*1024*1024
        })
        upload.on("httpUploadProgress",(progress)=>{
            console.log(`Uploaded ${progress.loaded} bytes out of ${progress.total} bytes`);
        })
        const result=(await upload.done()).Key
        if(!result)
        {
            throw new BadrequestException("file interrupted")
        }
        const rmpath=resolve(file.path)
        rm(rmpath,(err)=>{
            console.log(rmpath)
            console.log({err})
        })
        return result
    }
    
    async createPresignedURL({
        Bucket = BUCKET_NAME,
        path="public",
        filename,
        ContentType,
        expiresIn=30
    }: S3PresignedURLParams) {

        this.ensureConfigured(Bucket);
        const key=this.buildKey(path,{originalname:filename} as Express.Multer.File)
        const command=new PutObjectCommand({
            Bucket:BUCKET_NAME,
            Key:key,
            ContentType
        })
        const url=await getSignedUrl(this.s3Client,command,{
            expiresIn
        })
        return {
            url,
            key:command.input.Key,
        }
    }
}

export default new S3Config();
