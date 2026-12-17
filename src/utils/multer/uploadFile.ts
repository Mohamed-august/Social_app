import fs from "fs/promises";
import multer, { diskStorage, memoryStorage } from "multer";
import { BadRequestException } from "../error.handle";
import { fileTypeFromFile, fileTypeFromBuffer } from "file-type";

export enum StorageTypeEnum {
  HARD,
  MEMORY,
}

export const imageMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
  "image/bmp",
  "image/tiff",
  "image/x-icon",
  "image/heif",
];

export interface UploadFileOptions {
  dest?: string;
  storageType?: StorageTypeEnum;
  maxFileSizeMB?: number;
  allowedMimeTypes?: string[];
}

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
            const filename =
              username + "_" + Date.now() + "_" + file.originalname;
            cb(null, filename);
          },
        })
      : memoryStorage();

  return multer({
    storage,
  });
};
