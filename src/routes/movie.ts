import "dotenv/config"
import { Router, Request, Response } from "express"
import { error } from "node:console"
import { requireAuth } from "../middleware/requireAuth"
import { title } from "node:process"

const router= Router()
const tmdb_secret= process.env.TMDB_READ_TOKEN
type moiveRes={
    id: number, 
    title: string,
    language: string,
    overview: string,
    rel_date: string,
    adult:boolean,
    avg_rat: number,
    vote_count: number ,
    poster: string | null
}
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w500"; 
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
            return res.status(502).json({error:"TMDB request failed "})
        }
        const tmdbRes = await response.json()
        const movies: moiveRes[] = (tmdbRes.results ?? []).map((movie: any) => ({
            id: movie.id,
            title: movie.title,
            language: movie.original_language,
            overview: movie.overview,
            rel_date: movie.release_date,
            adult: movie.adult,
            avg_rat: movie.vote_average,
            vote_count: movie.vote_count,
            poster: movie.poster_path ? `${TMDB_IMAGE_BASE}${movie.poster_path}` : null,
        }))
        return res.status(200).json({ data: movies })
    } catch (error) {
        console.error("TMDB search error:", error);
    return res.status(500).json({ error: "Internal server error" });
    }
})

export default router