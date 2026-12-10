import "dotenv/config"
import { Router, Request, Response } from "express"
import { error } from "node:console"
import { requireAuth } from "../middleware/requireAuth"

const router= Router()
const tmdb_secret= process.env.TMDB_READ_TOKEN

router.get("/search",requireAuth, async(req:Request, res:Response)=>{
    try {
        const searchedItem= req.query.query ??{}
        if(typeof searchedItem!== "string" || !searchedItem.trim()){
            return res.status(400).json({ error: "Query parameter is required" });
        }
        const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(searchedItem)}&include_adult=true&language=en-US&page=1`;
        if (!tmdb_secret) {
         throw new Error("TDB Read token is missing from .env");}
        const response= await fetch(url, {
             method:"GET",
            headers:{accept: "application/json",
                Authorization:`Bearer ${tmdb_secret}`,
            }
           }
        )
        if(!response.ok){
            return res.status(response.status).json({error:"TMDB request failed "})
        }
        const tmdbRes= await response.json()
        return res.status(response.status).json({data: tmdbRes})
    } catch (error) {
        console.error("TMDB search error:", error);
    return res.status(500).json({ error: "Internal server error" });
    }
})

export default router