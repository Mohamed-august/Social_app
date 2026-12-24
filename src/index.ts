import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import userRouter, {
  routes as userRoutes,
} from "./modules/user/user.controller";
import chalk from "chalk";
import { PORT } from "./config/config";
import { DBConnection } from "./db/mongo.connection";
import { type IError } from "./utils/error.types";
// import { userModel } from "./db/models/user.model"
import cors from "cors";
import s3Services from "./utils/aws/s3.services";
import { promisify } from "node:util";
import { pipeline } from "node:stream";
import { StorageTypeEnum, uploadFile } from "./utils/multer/uploadFile";
import {
  GraphQLInt,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from "graphql";
import { createHandler } from "graphql-http/lib/use/express";
import { Server } from "socket.io";
import { decodeToken } from "./middlewares/auth.middleware";
import { redisClient } from "./db/redis.connection";
import { userSocketsKey } from "./utils/redis.services";
import { initIo } from "./socket/socket";
import chatRouter, {
  routes as chatRoutes,
} from "./modules/chat/chat.controller";
const createWritePipe = promisify(pipeline);
const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

DBConnection();

app.get("/", (req, res) => {
  res.status(200).json({
    message: "social media app",
  });
});

app.get(
  "/large",
  uploadFile({ storageType: StorageTypeEnum.HARD, dest: "xyz" }).single(
    "large",
  ),
  async (req, res, next) => {
    const file = req.file as Express.Multer.File;
    const data = await s3Services.uploadLargeFiles({ file, partSize: 80 });
    return res.json({ data });
  },
);

// app.get("/hooks",async(req,res)=>{
//     const user =await userModel.findById("6b055cdc8205b505c885aba9")
//     if(!user)
//     {
//         throw new NotFoundException()
//     }
//     user.fullname="Mohamed Hossam"
//     const data = await user.save()
//     res.status(200).json({data})
// })
app.use(chatRoutes.base, chatRouter);
app.use(userRoutes.base, userRouter);

const schema = new GraphQLSchema({
  query: new GraphQLObjectType({
    name: "query",
    fields: {
      hello: {
        type: GraphQLString,
        resolve: () => {
          return "hello";
        },
      },
      name: {
        type: GraphQLInt,
        resolve: () => {
          return 10;
        },
      },
    },
  }),
});

app.all(
  "/graphql",
  createHandler({
    schema,
  }),
);

app.use("/uploads", express.static("./uploads"));

// console.log(await userModel.find())

app.use((err: IError, req: Request, res: Response, next: NextFunction) => {
  res.status(err.statusCode || 500).json({
    message: err.message,
    statusCode: err.statusCode,
  });
});

app.all("/test/*key", async (req, res) => {
  const path = req.params.key.join("/");
  const { body } = await s3Services.getFile({ key: path });
  // res.status(200).json({ urls });
  return createWritePipe(body as NodeJS.ReadableStream, res);
});

const httpServer = app.listen(PORT, () => {
  console.log(chalk.green("server is running on port", PORT));
});

initIo(httpServer);
