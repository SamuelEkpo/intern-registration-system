import type { NextConfig } from "next";
import { SECURITY_HEADERS } from "./src/lib/session-gate";

// F-5: headers for static assets too (middleware covers dynamic routes).
const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: Object.entries(SECURITY_HEADERS).map(([key, value]) => ({ key, value })),
    }];
  },
};
export default config;
