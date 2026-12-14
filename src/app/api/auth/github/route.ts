import {startOAuth} from "@/lib/oauth-handler";
export const dynamic="force-dynamic";
export const GET=(req:Request)=>startOAuth(req,"github");
