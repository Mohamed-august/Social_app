import { redisClient } from "../db/redis.connection";
import { userSocketsKey } from "../utils/redis.services";
import { Server as HttpServer } from "http";
import { Server } from "socket.io";
let io: Server;
export const initIo = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });
  onConnection();
  return io;
};
const addUserSocket = async (
  socketId: string,
  userSockets: string[],
  userId: string,
) => {
  userSockets.push(socketId);
  await redisClient.set(userSocketsKey(userId), JSON.stringify(userSockets));
};
const removeUserSocket = async (
  socketId: string,
  userSockets: string[],
  userId: string,
) => {
  userSockets = userSockets.filter((ele) => ele !== socketId);
  await redisClient.set(userSocketsKey(userId), JSON.stringify(userSockets));
};

const onConnection = () => {
  // console.log(io);

  io.on("connection", async (socket) => {
    const userId = socket.user?.id as string;
    const userSockets = JSON.parse(
      (await redisClient.get(userSocketsKey(userId))) || "[]",
    );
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
