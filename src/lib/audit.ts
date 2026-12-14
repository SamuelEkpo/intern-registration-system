import {db} from "./db";
export const audit=(actorId:string|null,action:string,entity:string,entityId:string,detail?:string)=>db.auditLog.create({data:{actorId,action,entity,entityId,detail}});
