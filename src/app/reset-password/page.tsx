import type { Metadata } from "next";
import ResetForm from "./ResetForm";
export const metadata: Metadata = { title: "Set a new password",
  description: "Set a new password using your single-use reset link.",
  robots: { index: false, follow: false } };
export default function ResetPassword() { return <ResetForm />; }
