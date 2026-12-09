import { Router, Request, Response } from "express";
import bycrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { error } from "node:console";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
    try {
        const { email, name, password } = req.body ?? {};
    if (!email || !name || !password) {
        return res.status(400).json({ error: " Name, email, password are required." })
    }
    if (password.length < 6) {
        return res.status(400).json({ error: "Size Matters. Too small" })
    }

    const existingUser = await prisma.user.findUnique({
        where: { email },
    })
    if (existingUser) {
        return res.status(409).json({ error: "Email already exist" })
    }

    const passwordHash = await bycrypt.hash(password, 10)


    const user = await prisma.user.create({
        data: {
            email,
            name,
            passwordHash
        }
    });

    return res.status(201).json({
      message: "User registered",
      user: { id: user.id, email: user.email, name: user.name },
    });
    } catch (error) {
        console.error("Register error:", error);
    return res.status(500).json({ error: "Internal server error" });
    }
    

})

export default router