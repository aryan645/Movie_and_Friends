import {  Request, Response, NextFunction } from "express";
import jwt from 'jsonwebtoken'

const TAG="--Auth Middleware--"
export function requireAuth(req: Request, res: Response, next: NextFunction){
    const header= req.headers.authorization //grabing the bearer from header
    if(!header){
        return res.status(401).json({error:"Not logged in"})
    }
    const token = header.split(" ")[1];

    const jwtSecret= process.env.JWT_SECRET
    if(!jwtSecret){
        console.log(TAG,"jwt Secret is missing");
        return res.status(500).json({error:"Internal server error"})
    }
    try {
        const payload= jwt.verify(token, jwtSecret) as {userId: number}
        res.locals.userId= payload.userId

        next()
    } catch (error) {
        return res.status(401).json({error:"Invalid or expired token "})
    }
}