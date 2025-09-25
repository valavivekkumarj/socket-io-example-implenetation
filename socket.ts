import cors from 'cors';
import express, { Request, Response } from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';



const app=express();
const server=http.createServer(app);
const io=new SocketIOServer(server,{
    cors:{
        origin:"*",
        methods:["GET","POST","PUT","PATCH"]
    }
});

app.use(cors());
app.use(express.json());


interface INotification{
    sender:string
    receiver:string
    message:string
    read:boolean
}

const notifications:INotification[]=[];


//socket io connection
io.on("connection",(socket)=>{
    console.log("user connected");

    socket.on('join',(userId)=>{
        socket.join(userId);
        console.log(`user joined room ${userId}`);
    });



    socket.on("disconnect",()=>{
        console.log("user disconnected");
    });

});


    

app.post("/notifications",async(req:Request,res:Response)=>{
    const {sender,receiver,message}=req.body;
    const newNotification:INotification={sender,receiver,message,read:false};
    notifications.push(newNotification);
    io.to(receiver).emit("newNotification",newNotification);
    res.status(201).json({success:true,newNotification});
});

app.get("/notifications/:userId",async(req:Request,res:Response)=>{
    const {userId}=req.params;
    const userNotifications=notifications.filter(n=>n.receiver===userId);
    res.status(200).json({success:true,notifications:userNotifications});
});

server.listen(3000,()=>{
    console.log("Server is running on port 3000");
});