import {cookies} from "next/headers";import {timingSafeEqual,createHmac} from "crypto";
export {hashPassword,verifyPassword} from "./password";
const secret=()=>{const s=process.env.AUTH_SECRET;
 if(process.env.NODE_ENV==="production"&&(!s||s.length<32))throw new Error("AUTH_SECRET must be set (32+ chars) in production");
 return s||"dev-only-change-me"};
const b64=(o:any)=>Buffer.from(JSON.stringify(o)).toString("base64url");
function sign(payload:any){const body=b64({alg:"HS256"})+"."+b64(payload);
 return body+"."+createHmac("sha256",secret()).update(body).digest("base64url")}
export async function createSession(user:{id:string;email:string;role:string;name:string}){
 const token=sign({sub:user.id,email:user.email,role:user.role,name:user.name,exp:Math.floor(Date.now()/1000)+604800});
 (await cookies()).set("session",token,{httpOnly:true,sameSite:"lax",path:"/",maxAge:604800,secure:process.env.NODE_ENV==="production"});}
export async function currentUser(){const t=(await cookies()).get("session")?.value;if(!t)return null;
 const[head,body,sig]=t.split(".");if(!sig)return null;
 const expected=createHmac("sha256",secret()).update(head+"."+body).digest("base64url");
 if(sig.length!==expected.length||!timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))return null;
 const payload=JSON.parse(Buffer.from(body,"base64url").toString());
 if(payload.exp<Math.floor(Date.now()/1000))return null;
 return{id:payload.sub,email:payload.email,role:payload.role,name:payload.name}}
export async function requireRole(...roles:string[]){const u=await currentUser();if(!u||!roles.includes(u.role))throw new Error("UNAUTHORIZED");return u}