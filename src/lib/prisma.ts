import "dotenv/config"
import { PrismaPg }  from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client"

//creating a connection to the databasle.
const adapter = new  PrismaPg ({connectionString: process.env.DATABASE_URL})
export const prisma= new PrismaClient({adapter})
// here we have one share prisma object. 