"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_controller_1 = __importStar(require("./modules/user/user.controller"));
const chalk_1 = __importDefault(require("chalk"));
const config_1 = require("./config/config");
const mongo_connection_1 = require("./db/mongo.connection");
// import { userModel } from "./db/models/user.model"
const cors_1 = __importDefault(require("cors"));
const s3_services_1 = __importDefault(require("./utils/aws/s3.services"));
const node_util_1 = require("node:util");
const node_stream_1 = require("node:stream");
const uploadFile_1 = require("./utils/multer/uploadFile");
const graphql_1 = require("graphql");
const express_2 = require("graphql-http/lib/use/express");
const socket_io_1 = require("socket.io");
const createWritePipe = (0, node_util_1.promisify)(node_stream_1.pipeline);
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: "*" }));
app.use(express_1.default.json());
(0, mongo_connection_1.DBConnection)();
app.get("/", (req, res) => {
    res.status(200).json({
        msg: "social media app",
    });
});
app.get("/large", (0, uploadFile_1.uploadFile)({ storageType: uploadFile_1.StorageTypeEnum.HARD, dest: "xyz" }).single("large"), async (req, res, next) => {
    const file = req.file;
    const data = await s3_services_1.default.uploadLargeFiles({ file, partSize: 80 });
    return res.json({ data });
});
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
app.use(user_controller_1.routes.base, user_controller_1.default);
const schema = new graphql_1.GraphQLSchema({
    query: new graphql_1.GraphQLObjectType({
        name: "query",
        fields: {
            hello: {
                type: graphql_1.GraphQLString,
                resolve: () => {
                    return "hello";
                },
            },
            name: {
                type: graphql_1.GraphQLInt,
                resolve: () => {
                    return 10;
                },
            },
        },
    }),
});
app.all("/graphql", (0, express_2.createHandler)({
    schema,
}));
app.use("/uploads", express_1.default.static("./uploads"));
// console.log(await userModel.find())
app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        msg: err.message,
        statusCode: err.statusCode,
    });
});
app.all("/test/*key", async (req, res) => {
    const path = req.params.key.join("/");
    const { body } = await s3_services_1.default.getFile({ key: path });
    // res.status(200).json({ urls });
    return createWritePipe(body, res);
});
const httpServer = app.listen(config_1.PORT, () => {
    console.log(chalk_1.default.green("server is running on port", config_1.PORT));
});
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: "*",
    },
});
io.on("connection", (socket) => {
    console.log({ id: socket.id });
    console.log("new connection");
});
//# sourceMappingURL=index.js.map