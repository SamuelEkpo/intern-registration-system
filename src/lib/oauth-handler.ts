import {NextResponse} from "next/server";
import {randomBytes} from "crypto";
import {db} from "./db";
import {createSession,hashPassword} from "./auth";
import {audit} from "./audit";
import {Provider,providerConfigured,authorizeUrl,newState,stateMatches,fetchProfile,roleForOAuthUser,appUrl} from "./oauth";
const stateCookie=(p:Provider)=>`oauth_state_${p}`;
const fail=(req:Request,msg:string)=>NextResponse.redirect(`${appUrl(req)}/login?error=${encodeURIComponent(msg)}`);
export function startOAuth(req:Request,p:Provider){
 if(!providerConfigured(p))return fail(req,`${p==="google"?"Google":"GitHub"} sign-in is not configured yet.`);
 const state=newState();
 const res=NextResponse.redirect(authorizeUrl(req,p,state));
 res.cookies.set(stateCookie(p),state,{httpOnly:true,sameSite:"lax",path:"/",maxAge:600,secure:appUrl(req).startsWith("https://")});
 return res;
}
export async function finishOAuth(req:Request,p:Provider){
 const label=p==="google"?"Google":"GitHub";
 if(!providerConfigured(p))return fail(req,`${label} sign-in is not configured yet.`);
 const url=new URL(req.url);
 const code=url.searchParams.get("code"),state=url.searchParams.get("state");
 const expected=req.headers.get("cookie")?.split(";").map(s=>s.trim()).find(s=>s.startsWith(stateCookie(p)+"="))?.slice(stateCookie(p).length+1);
 if(url.searchParams.get("error")||!code)return fail(req,`${label} sign-in was cancelled or denied.`);
 if(!stateMatches(expected,state))return fail(req,"Sign-in security check failed. Please try again.");
 try{
  const profile=await fetchProfile(req,p,code);
  const idField=p==="google"?"googleId":"githubId";
  let user=await db.user.findFirst({where:{OR:[{[idField]:profile.providerId},{email:profile.email}]} as any});
  if(user){
   if(!(user as any)[idField])user=await db.user.update({where:{id:user.id},data:{[idField]:profile.providerId} as any});
  }else{
   user=await db.user.create({data:{name:profile.name,email:profile.email,role:roleForOAuthUser(null) as any,
    passwordHash:await hashPassword(randomBytes(32).toString("hex")),[idField]:profile.providerId} as any});
  }
  await createSession(user);
  await audit(user.id,`OAUTH_LOGIN_${p.toUpperCase()}`,"User",user.id,`role=${user.role}`);
  const res=NextResponse.redirect(`${appUrl(req)}/dashboard`);
  res.cookies.delete(stateCookie(p));
  return res;
 }catch(e:any){
  const msg=e?.message==="email_not_verified"
   ?`Your ${label} email is not verified, so sign-in was refused.`
   :`${label} sign-in failed. Please try again or use email and password.`;
  return fail(req,msg);
 }
}
