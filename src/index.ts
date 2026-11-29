import express, { type NextFunction, type Request, type Response } from "express"
import userRouter, { routes as userRoutes} from "./modules/user/user.controller"
import chalk from "chalk"
import { PORT } from "./config/config"
import { DBConnection } from "./db/mongo.connection"
import { type IError } from "./utils/error.handle"
// import { userModel } from "./db/models/user.model"
import cors from "cors"
const app =express()
app.use(cors({origin:"*"}))
app.use(express.json())

DBConnection()


app.get("/",(req,res)=>
{
    res.status(200).json({
        msg:"social media app"
    })
})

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

app.use(userRoutes.base,userRouter)

app.use("/uploads",express.static("./uploads"))

// console.log(await userModel.find())

app.use((err : IError , req : Request , res : Response, next : NextFunction)=>{

    res.status(err.statusCode || 500).json({
        msg:err.message,
        statusCode:err.statusCode
    })
})

app.listen(PORT,()=>{
    console.log(chalk.green("server is running on port",PORT));
    
})
