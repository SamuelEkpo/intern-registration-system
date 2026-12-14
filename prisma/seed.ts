import {PrismaClient} from "../src/generated/prisma";import {hashPassword} from "../src/lib/password";
const db=new PrismaClient();
async function main(){
 const email=(process.env.ADMIN_EMAIL||"admin@example.com").toLowerCase();
 const password=process.env.ADMIN_PASSWORD;
 if(!password)throw new Error("Set ADMIN_PASSWORD in the environment before seeding (no default password is shipped).");
 await db.user.upsert({where:{email},create:{name:process.env.ADMIN_NAME||"HR Admin",email,role:"HR_ADMIN",passwordHash:await hashPassword(password)},update:{}});
 const cohort=await db.cohort.upsert({where:{id:"demo-cohort"},create:{id:"demo-cohort",name:"Demo Cohort (sample data)",intakeStart:new Date(),intakeEnd:new Date(Date.now()+90*864e5),tracks:["frontend","backend","data"],isDemo:true},update:{}});
 await db.intern.upsert({where:{email:"demo.intern@example.com"},create:{name:"Demo Intern (sample)",email:"demo.intern@example.com",phone:"+2340000000000",university:"Sample University",course:"Computer Science",graduationYear:2027,track:"backend",cohortId:cohort.id,application:{create:{}}},update:{}});
 console.log("Seeded HR admin",email,"+ clearly-labelled demo cohort/intern.");}
main().finally(()=>db.$disconnect());
