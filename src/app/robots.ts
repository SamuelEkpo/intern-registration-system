import type { MetadataRoute } from "next";
const SITE = (process.env.APP_URL || "https://intern-registration-system.onrender.com").replace(/\/$/, "");
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/api/"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
