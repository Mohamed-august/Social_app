import { NextFunction, Request, Response } from "express";
import { imageMimeTypes } from "./uploadFile";
import { fileTypeFromBuffer, fileTypeFromFile } from "file-type";
import { BadRequestException } from "../error.handle";

export const fileCheck = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Support both upload.single() (req.file) and upload.fields()/array() (req.files)
    const files: Express.Multer.File[] = [];
    if (req.file) files.push(req.file);
    if (Array.isArray(req.files)) {
      files.push(...req.files);
    } else if (req.files) {
      for (const list of Object.values(req.files)) files.push(...list);
    }

    if (!files.length) {
      throw new BadRequestException("file is required");
    }

    for (const file of files) {
      const data = file.buffer
        ? await fileTypeFromBuffer(file.buffer)
        : file.path
          ? await fileTypeFromFile(file.path)
          : undefined;

      if (!data || !imageMimeTypes.includes(data.mime)) {
        throw new BadRequestException("file type not included");
      }
    }

    next();
  };
};
