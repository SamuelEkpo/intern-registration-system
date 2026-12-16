import {PrismaClient} from "../src/generated/prisma";import {hashPassword} from "../src/lib/password";
const db=new PrismaClient();
async function main(){
 const email=(process.env.ADMIN_EMAIL||"admin@example.com").toLowerCase();
 const password=process.env.ADMIN_PASSWORD;
 if(!password)throw new Error("Set ADMIN_PASSWORD in the environment before seeding (no default password is shipped).");
 await db.user.upsert({where:{email},create:{name:process.env.ADMIN_NAME||"HR Admin",email,role:"HR_ADMIN",passwordHash:await hashPassword(password)},update:{}});
 if(!(await db.cohort.findFirst()))await db.cohort.create({data:{id:"2026-cohort",name:"2026 Cohort",intakeStart:new Date(),intakeEnd:new Date(Date.now()+90*864e5),tracks:["frontend","backend","data"]}});
 console.log("Seeded HR admin",email,"+ 2026 Cohort.");}
main().finally(()=>db.$disconnect());
