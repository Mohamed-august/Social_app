import { NextFunction, Request, Response } from "express";
import { imageMimeTypes, StorageTypeEnum } from "./uploadFile";
import { fileTypeFromBuffer } from "file-type";
import { BadRequestException } from "../error.handle";

export const fileCheck = (storageType = StorageTypeEnum.HARD) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const file = req.file as Express.Multer.File;
    const { mimetype } = file;
    const data = await fileTypeFromBuffer(file.buffer);
    if (!data) {
      throw new BadRequestException("file type not included");
    }
    const mimeType = data.mime;
    if (!imageMimeTypes.includes(mimeType)) {
      throw new BadRequestException("file type not included");
    }
    next();
  };
};
