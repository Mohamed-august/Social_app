import { Response } from "express";

export const successRes = ({
  res,
  data = {},
  message = "Done",
  status = 200,
}: {
  res: Response;
  data?: Object;
  message?: string;
  status?: number;
}) => {
  return res.status(status).json({
    data,
    message,
    status,
    timestamp: new Date(Date.now()),
  });
};
