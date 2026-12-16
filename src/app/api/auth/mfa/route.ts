import {db} from "@/lib/db";import {currentUser,verifyPassword} from "@/lib/auth";import {newTotpSecret,encryptSecret,decryptSecret,verifyTotp,otpauthUrl} from "@/lib/totp";import {audit} from "@/lib/audit";import {NextResponse} from "next/server";
export async function GET(){const u=await currentUser();if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 const user=await db.user.findUnique({where:{id:u.id},select:{mfaEnabledAt:true,role:true}});return NextResponse.json({enabled:!!user?.mfaEnabledAt,role:user?.role})}
export async function POST(req:Request){const u=await currentUser();if(!u)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 if(!["HR_ADMIN","MENTOR","IT"].includes(u.role))return NextResponse.json({error:"Staff only"},{status:403});
 const b=await req.json().catch(()=>({}));const user=await db.user.findUnique({where:{id:u.id}});if(!user)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 if(b.action==="setup"){if(user.mfaEnabledAt)return NextResponse.json({error:"MFA already enabled"},{status:400});
  const secret=newTotpSecret();await db.user.update({where:{id:u.id},data:{mfaSecret:encryptSecret(secret)}});
  return NextResponse.json({secret,otpauthUrl:otpauthUrl(user.email,secret)})}
 if(b.action==="verify"){if(!user.mfaSecret)return NextResponse.json({error:"Start setup first"},{status:400});
  if(!verifyTotp(decryptSecret(user.mfaSecret),String(b.code||"")))return NextResponse.json({error:"Invalid code"},{status:400});
  await db.user.update({where:{id:u.id},data:{mfaEnabledAt:new Date()}});await audit(u.id,"MFA_ENABLED","User",u.id).catch(()=>{});
  return NextResponse.json({enabled:true})}
 if(b.action==="disable"){if(!(await verifyPassword(String(b.password||""),user.passwordHash)))return NextResponse.json({error:"Password required"},{status:400});
  if(user.mfaSecret&&!verifyTotp(decryptSecret(user.mfaSecret),String(b.code||"")))return NextResponse.json({error:"Invalid code"},{status:400});
  await db.user.update({where:{id:u.id},data:{mfaSecret:null,mfaEnabledAt:null}});await audit(u.id,"MFA_DISABLED","User",u.id).catch(()=>{});
  return NextResponse.json({enabled:false})}
 return NextResponse.json({error:"Unknown action"},{status:400})}
