import type { Metadata } from "next";
import ForgotForm from "./ForgotForm";
export const metadata: Metadata = { title: "Forgot password",
  description: "Request a single-use link to reset your Intern Registration System password.",
  robots: { index: false, follow: false } };
export default function ForgotPassword() { return <ForgotForm />; }
