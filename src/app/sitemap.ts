import type { MetadataRoute } from "next";
const SITE = (process.env.APP_URL || "https://intern-registration-system.onrender.com").replace(/\/$/, "");
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/apply", "/status", "/privacy", "/terms", "/login"].map((p) => ({
    url: SITE + p, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7,
  }));
}
