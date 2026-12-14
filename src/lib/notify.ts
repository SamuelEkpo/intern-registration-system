import {db} from "./db";
// Notification outbox: always recorded. If BREVO_API_KEY + NOTIFY_FROM are set, sends via Brevo HTTPS API.
export async function notify(toEmail:string,subject:string,body:string){
 const n=await db.notification.create({data:{toEmail,subject,body}});
 if(process.env.BREVO_API_KEY&&process.env.NOTIFY_FROM){
  try{const r=await fetch("https://api.brevo.com/v3/smtp/email",{method:"POST",headers:{"api-key":process.env.BREVO_API_KEY,"content-type":"application/json"},body:JSON.stringify({sender:{email:process.env.NOTIFY_FROM},to:[{email:toEmail}],subject,textContent:body})});
  if(r.ok)await db.notification.update({where:{id:n.id},data:{status:"SENT",sentAt:new Date()}});}catch{}}
 return n;}
