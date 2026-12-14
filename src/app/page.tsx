import Landing3D from "@/components/Landing3D";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Intern Registration System — Sterling Technologies",
  description: "Register for a Sterling Technologies internship cohort, get onboarded, and start building. Apply online and track your application with your reference number.",
};
export default function Home() { return <Landing3D />; }
