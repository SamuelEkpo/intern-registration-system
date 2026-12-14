import type { Metadata } from "next";
import StatusForm from "./StatusForm";
export const metadata: Metadata = { title: "Check application status",
  description: "Check your internship application status with your reference number and email address." };
export default function Status() { return <StatusForm />; }
