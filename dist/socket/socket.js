"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initIo = void 0;
const redis_connection_1 = require("../db/redis.connection");
const redis_services_1 = require("../utils/redis.services");
const socket_io_1 = require("socket.io");
let io;
const initIo = (httpServer) => {
    io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: "*",
        },
    });
    onConnection();
    return io;
};
exports.initIo = initIo;
const addUserSocket = async (socketId, userSockets, userId) => {
    userSockets.push(socketId);
    await redis_connection_1.redisClient.set((0, redis_services_1.userSocketsKey)(userId), JSON.stringify(userSockets));
};
const removeUserSocket = async (socketId, userSockets, userId) => {
    userSockets = userSockets.filter((ele) => ele !== socketId);
    await redis_connection_1.redisClient.set((0, redis_services_1.userSocketsKey)(userId), JSON.stringify(userSockets));
};
const onConnection = () => {
    // console.log(io);
    io.on("connection", async (socket) => {
        const userId = socket.user?.id;
        const userSockets = JSON.parse((await redis_connection_1.redisClient.get((0, redis_services_1.userSocketsKey)(userId))) || "[]");
        addUserSocket(socket.id, userSockets, userId);
        console.log({ userSockets });
        socket.on("disconnect", () => {
            removeUserSocket(socket.id, userSockets, userId);
            console.log({ userSockets });
        });
        // io.emit("hello", "hello from back to front");
        // console.log(socket.id);
        // console.log(socket.handshake);
        // console.log("admin");
        // socket.emit("test", "hello", (message: string) => {
        //   console.log("data received", message);
        // });
        // socket.emit("hello", "hello from back to front");
        // socket.join("xyz");
        // socket.to("xyz").emit("hello", "hello from back to front");
        // socket.on("disconnect", () => {
        //   console.log("socket", socket.id, "disconnected");
        // });
    });
};
//# sourceMappingURL=socket.js.map