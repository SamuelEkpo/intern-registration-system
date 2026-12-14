import type { Metadata } from "next";
export const metadata: Metadata = { title: "Activate your account", description: "Set your password to finish activating your intern account." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
