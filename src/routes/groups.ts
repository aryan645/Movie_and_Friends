import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";
import { error } from "node:console";
const TAG= "--groups--"
const router = Router();

router.use(requireAuth);

router.post("/", async(req: Request, res: Response)=>{
    try {
        const userId= res.locals.userId as number
        const {name}= req.body ?? {}
        if(typeof name !=='string' || !name.trim()){
            return res.status(400).json({error:"Group name is mandantory"})
        }
        const trimmedName= name.trim()
        if(trimmedName.length>50){
            return res.status(400).json({error:"group name must be 50 character or less"})
        }

        const group= await prisma.group.create({
            data:{
                name: trimmedName,
                members:{
                    create:{userId, role:"ADMIN"},
                },
            },
            include :{members:true}
        })
        return res.status(201).json({data: group})

    } catch (error) {
        console.log(TAG, "Create group error", error);
        return res.status(500).json({error:"Internal server Error"})
        
    }
})

//giving back the groups the user is in. 
router.get("/",async (req: Request, res: Response)=>{
    try {
        const userId= res.locals.userId as number
         
        const memberships= await prisma.groupMember.findMany({
            where:{userId: userId},
            include: {group: true},
            orderBy:{joinedAt:"desc"}
        })
        const groups= memberships.map((m)=>({
            id: m.group.id,
            name: m.group.name,
            myRole: m.role
        }))
        return res.status(200).json({data: groups})
    } catch (error) {
        console.log(TAG, "Listing group error", error);
        return res.status(500).json({error: "Internal Server Error"})
    }
})

export default router;
