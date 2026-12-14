import {scrypt,randomBytes,timingSafeEqual} from "crypto";import {promisify} from "util";
const scryptAsync=promisify(scrypt) as any;
export async function hashPassword(p:string){const salt=randomBytes(16).toString("hex");const key=await scryptAsync(p,salt,64);return `scrypt:${salt}:${key.toString("hex")}`}
export async function verifyPassword(p:string,stored:string){const[,salt,hex]=stored.split(":");if(!salt)return false;
 const key=await scryptAsync(p,salt,64);return timingSafeEqual(Buffer.from(hex,"hex"),key)}
