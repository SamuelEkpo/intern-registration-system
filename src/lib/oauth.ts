import {randomBytes,timingSafeEqual} from "crypto";
export type Provider="google"|"github";
export interface OAuthProfile{providerId:string;email:string;name:string}
const CONF={
 google:{id:"GOOGLE_CLIENT_ID",secret:"GOOGLE_CLIENT_SECRET",auth:"https://accounts.google.com/o/oauth2/v2/auth",scope:"openid email profile"},
 github:{id:"GITHUB_CLIENT_ID",secret:"GITHUB_CLIENT_SECRET",auth:"https://github.com/login/oauth/authorize",scope:"read:user user:email"},
} as const;
export const providerConfigured=(p:Provider)=>Boolean(process.env[CONF[p].id]&&process.env[CONF[p].secret]);
export const appUrl=(req:Request)=>(process.env.APP_URL||new URL(req.url).origin).replace(/\/$/,"");
export const redirectUri=(req:Request,p:Provider)=>`${appUrl(req)}/api/auth/${p}/callback`;
export const newState=()=>randomBytes(32).toString("base64url");
export function stateMatches(expected:string|undefined,actual:string|null){
 if(!expected||!actual)return false;
 const a=Buffer.from(expected),b=Buffer.from(actual);
 return a.length===b.length&&timingSafeEqual(a,b);
}
export function authorizeUrl(req:Request,p:Provider,state:string){
 const u=new URL(CONF[p].auth);
 u.searchParams.set("client_id",process.env[CONF[p].id]!);
 u.searchParams.set("redirect_uri",redirectUri(req,p));
 u.searchParams.set("response_type","code");
 u.searchParams.set("scope",CONF[p].scope);
 u.searchParams.set("state",state);
 if(p==="google"){u.searchParams.set("access_type","online");u.searchParams.set("prompt","select_account");}
 return u.toString();
}
/** Role guard: OAuth never grants staff roles. Existing users keep their role; new users are INTERN. */
export function roleForOAuthUser(existing:{role:string}|null):string{
 return existing?existing.role:"INTERN";
}
async function tokenExchange(req:Request,p:Provider,code:string){
 const body=new URLSearchParams({client_id:process.env[CONF[p].id]!,client_secret:process.env[CONF[p].secret]!,code,redirect_uri:redirectUri(req,p),grant_type:"authorization_code"});
 const url=p==="google"?"https://oauth2.googleapis.com/token":"https://github.com/login/oauth/access_token";
 const r=await fetch(url,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded",accept:"application/json"},body});
 if(!r.ok)throw new Error("token_exchange_failed");
 const j:any=await r.json();
 if(!j.access_token)throw new Error("token_exchange_failed");
 return j.access_token as string;
}
export async function fetchProfile(req:Request,p:Provider,code:string):Promise<OAuthProfile>{
 const token=await tokenExchange(req,p,code);
 const headers={authorization:`Bearer ${token}`,accept:"application/json"};
 if(p==="google"){
  const r=await fetch("https://openidconnect.googleapis.com/v1/userinfo",{headers});
  if(!r.ok)throw new Error("profile_failed");
  const j:any=await r.json();
  if(!j.email||j.email_verified!==true)throw new Error("email_not_verified");
  return{providerId:String(j.sub),email:String(j.email).toLowerCase(),name:j.name||String(j.email).split("@")[0]};
 }
 const r=await fetch("https://api.github.com/user",{headers:{...headers,"x-github-api-version":"2022-11-28"}});
 if(!r.ok)throw new Error("profile_failed");
 const j:any=await r.json();
 const er=await fetch("https://api.github.com/user/emails",{headers:{...headers,"x-github-api-version":"2022-11-28"}});
 if(!er.ok)throw new Error("profile_failed");
 const emails:any[]=await er.json();
 const chosen=emails.find(e=>e.primary&&e.verified)||emails.find(e=>e.verified);
 if(!chosen)throw new Error("email_not_verified");
 return{providerId:String(j.id),email:String(chosen.email).toLowerCase(),name:j.name||j.login||String(chosen.email).split("@")[0]};
}
