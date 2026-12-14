import LoginForm from "./LoginForm";
import {providerConfigured} from "@/lib/oauth";
export const dynamic="force-dynamic";
export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}){
 const {error}=await searchParams;
 return <LoginForm googleReady={providerConfigured("google")} githubReady={providerConfigured("github")} error={error}/>;
}
