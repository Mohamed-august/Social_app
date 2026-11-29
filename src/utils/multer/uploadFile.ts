import fs from "fs/promises"
import multer, { diskStorage } from "multer"

export const uploadFile=(dest:string="/general")=>
{

    const storage= diskStorage({
        destination:async(req,file,cb)=>{
            const userId=req.user?._id
            const folderName=`./uploads/${dest}_${userId}`
            try{
                await fs.access(folderName)
            }
            catch(error)
            {
                await fs.mkdir(folderName,{
                    recursive:true
                })
            }
            
            cb(null,folderName)
        },

        filename:(req,file,cb)=>
        {
            const username=req.user?.userName ||""
            const filename=username + "_" + Date.now() + "_" + file.originalname
            cb(null,filename)
        }
    })

    return multer({
        storage
    })
}
