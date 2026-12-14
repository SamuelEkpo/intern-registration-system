import type { Metadata } from "next";
export const metadata: Metadata = { title: "Apply for an internship", description: "Apply for a Sterling Technologies internship cohort: tell us who you are, where you study, and the track and cohort you want." };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
