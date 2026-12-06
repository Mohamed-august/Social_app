    import fs from "fs/promises";
    import multer, { diskStorage, memoryStorage } from "multer";
    import { BadrequestException } from "../error.handle";

    export enum StorageTypeEnum {
        HARD,
        MEMORY,
    }

    export interface UploadFileOptions {
        dest?: string;
        storageType?: StorageTypeEnum;
        maxFileSizeMB?: number;
        allowedMimeTypes?: string[];
    }

    export const imageMimeTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
    ];

    export const uploadFile = ({
        dest = "/general",
        storageType = StorageTypeEnum.HARD,
        maxFileSizeMB = 5,
        allowedMimeTypes,
    }: UploadFileOptions = {}) => {
        const storage =
            storageType === StorageTypeEnum.HARD
                ? diskStorage({
                    destination: async (req, file, cb) => {
                        const userId = req.user?._id;
                        const folderName = `./uploads/${dest}_${userId}`;
                        try {
                            await fs.access(folderName);
                        } catch {
                            await fs.mkdir(folderName, {
                                recursive: true,
                            });
                        }

                        cb(null, folderName);
                    },

                    filename: (req, file, cb) => {
                        const username = req.user?.userName || "";
                        const filename = username + "_" + Date.now() + "_" + file.originalname;
                        cb(null, filename);
                    },
                })
                : memoryStorage();

        return multer({
            storage,
            limits: {
                fileSize: maxFileSizeMB * 1024 * 1024,
            },
            ...(allowedMimeTypes
                ? {
                    fileFilter: (req, file, cb) => {
                        if (!allowedMimeTypes.includes(file.mimetype)) {
                            cb(new BadrequestException(`Invalid file type: ${file.mimetype}`));
                            return;
                        }
                        cb(null, true);
                    },
                }
                : {}),
        });
    };
