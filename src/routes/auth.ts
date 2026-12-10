import "dotenv/config"
import { Router, Request, Response } from "express";
import bycrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { error } from "node:console";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/requireAuth";
const TAG="--Auth Router--"
const router = Router();
const jwtSecret= process.env.JWT_SECRET

router.post("/register", async (req: Request, res: Response) => {
    try {
        const { email, name, password } = req.body ?? {};

        if (typeof email !== "string" || !name || !password) {
            return res.status(400).json({ error: " Name, email, password are required." })
        }

        const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
        return res.status(400).json({ error: " Name, email, password are required." })
    }
    if (password.length < 6) {
        return res.status(400).json({ error: "Size Matters. Too small" })
    }

    const existingUser = await prisma.user.findUnique({
        where: { email: cleanEmail },
    })
    if (existingUser) {
        return res.status(409).json({ error: "Email already exist" })
    }

    const passwordHash = await bycrypt.hash(password, 10)


    const user = await prisma.user.create({
        data: {
            email: cleanEmail,
            name,
            passwordHash
        }
    });

    return res.status(201).json({
      message: "User registered",
      user: { id: user.id, email: user.email, name: user.name },
    });
    } catch (error: any) {
        if(error.code === "P2002"){
            return res.status(409).json({error:"3 spidermans??? "})
        }
        console.error("Register error:", error);
    return res.status(500).json({ error: "Internal server error" });
    }
    

})

router.post("/login", async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body ?? {};
        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ error: " Email, Password are required." })
        }
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail || !password) {
            return res.status(400).json({ error: " Email, Password are required." })
        }
        
        const existingUser = await prisma.user.findUnique({
            where: { email: cleanEmail },
        })
        if (!existingUser) {
            return res.status(401).json({ error: "Invalid email or password" })
        }
        const isMatch= await bycrypt.compare(password, existingUser.passwordHash)
        if(!isMatch){
            return res.status(401).json({ error: "Invalid email or password" })
        }

        //creating token
        if (!jwtSecret) {
  throw new Error("JWT_SECRET is missing from .env");
}
        const token= jwt.sign(
            {userId: existingUser.id},
            jwtSecret,
            {expiresIn:"7d"}
        )
        return res.status(200).json({token, user:{id: existingUser.id, email: existingUser.email, name: existingUser.name}})
    } catch (error) {
        console.log(TAG, "Error", error);
         return res.status(500).json({ error: "Internal server error" });
    }
})

router.get("/me", requireAuth, async(req:Request, res: Response)=>{
    try {
        const userId= res.locals.userId
        const existingUser= await prisma.user.findUnique({
            where:{id: userId}
        })
         if (!existingUser) {
            return res.status(401).json({ error: "Account deleted" })
        }
        return res.status(200).json({user:{id:existingUser.id,email: existingUser.email, name: existingUser.name }})
    } catch (error) {
        console.log(TAG, "Error", error);
         return res.status(500).json({ error: "Internal server error" });
    }
})

export default router