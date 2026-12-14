import LoginForm from "./LoginForm";
import {providerConfigured} from "@/lib/oauth";
import type {Metadata} from "next";
export const metadata:Metadata={title:"Sign in",description:"Sign in to the Intern Registration System dashboard."};
export const dynamic="force-dynamic";
export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}){
 const {error}=await searchParams;
 return <LoginForm googleReady={providerConfigured("google")} githubReady={providerConfigured("github")} error={error}/>;
}
