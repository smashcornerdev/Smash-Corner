import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/cart", "/request", "/done", "/pay", "/account", "/sign-in", "/sign-up", "/signed-in"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
