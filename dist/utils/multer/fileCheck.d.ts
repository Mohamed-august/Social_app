import { NextFunction, Request, Response } from "express";
import { StorageTypeEnum } from "./uploadFile";
export declare const fileCheck: (storageType?: StorageTypeEnum) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=fileCheck.d.ts.map