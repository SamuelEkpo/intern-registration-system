import {finishOAuth} from "@/lib/oauth-handler";
export const dynamic="force-dynamic";
export const GET=(req:Request)=>finishOAuth(req,"google");
