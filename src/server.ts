import express, { Request, Response } from "express";
import { prisma } from "./lib/prisma";
import { userInfo } from "node:os";
import authRouter from "./routes/auth"
import moiveRouter from "./routes/movie"
import groupRouter from "./routes/groups"
const app = express();
const PORT = 3000;

app.use(express.json()); // parsing incoming json
app.use("/auth", authRouter) //pluggin our router in,. 
app.use("/movie",moiveRouter )
app.use( "/groups", groupRouter)

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "Ok" });
});

app.get("/users", async(req: Request, res:Response)=>{
 try {
   const User= await prisma.user.findMany({
    select:{
      id: true,
      email: true,
      name: true
    }
  })
  res.json({ User });
 } catch (error) {
  console.log("Error finding user", error);
  res.status(500).json({error:"Failed to fetch Users"})
  
 } 
})



app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
