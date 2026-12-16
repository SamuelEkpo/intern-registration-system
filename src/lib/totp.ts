import {createHmac,randomBytes,createCipheriv,createDecipheriv,createHash,timingSafeEqual} from "crypto";
const B="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32(buf:Buffer){let bits=0,val=0,out="";for(const b of buf){val=(val<<8)|b;bits+=8;while(bits>=5){out+=B[(val>>>(bits-5))&31];bits-=5}}if(bits)out+=B[(val<<(5-bits))&31];return out}
export function unbase32(s:string){let bits=0,val=0;const out:number[]=[];for(const c of s.toUpperCase().replace(/[^A-Z2-7]/g,"")){val=(val<<5)|B.indexOf(c);bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}}return Buffer.from(out)}
export const newTotpSecret=()=>base32(randomBytes(20));
export function totpCode(secret:string,at=Date.now()){const c=Math.floor(at/30000);const msg=Buffer.alloc(8);msg.writeBigUInt64BE(BigInt(c));const h=createHmac("sha1",unbase32(secret)).update(msg).digest();const o=h[h.length-1]&15;const n=((h[o]&127)<<24)|((h[o+1]&255)<<16)|((h[o+2]&255)<<8)|(h[o+3]&255);return String(n%1e6).padStart(6,"0")}
export function verifyTotp(secret:string,code:string,at=Date.now()){if(!/^\d{6}$/.test(code||""))return false;return [-30000,0,30000].some(d=>{const e=totpCode(secret,at+d);return timingSafeEqual(Buffer.from(e),Buffer.from(code))})}
const key=()=>createHash("sha256").update(process.env.AUTH_SECRET||"dev-only-change-me").digest();
export function encryptSecret(v:string){const iv=randomBytes(12),c=createCipheriv("aes-256-gcm",key(),iv);const e=Buffer.concat([c.update(v,"utf8"),c.final()]);return ["v1",iv.toString("base64url"),c.getAuthTag().toString("base64url"),e.toString("base64url")].join(".")}
export function decryptSecret(v:string){const[,iv,tag,e]=v.split(".");const d=createDecipheriv("aes-256-gcm",key(),Buffer.from(iv,"base64url"));d.setAuthTag(Buffer.from(tag,"base64url"));return Buffer.concat([d.update(Buffer.from(e,"base64url")),d.final()]).toString()}
export const otpauthUrl=(email:string,secret:string)=>`otpauth://totp/${encodeURIComponent("InternReg:"+email)}?secret=${secret}&issuer=InternReg&digits=6&period=30`;
