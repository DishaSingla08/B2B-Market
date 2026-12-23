import type { MetadataRoute } from "next";
import { appConfig } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/markets", "/raw-materials", "/directory", "/businesses/", "/listings/"],
      disallow: ["/api/", "/admin", "/dashboard", "/post"],
    },
    sitemap: `${appConfig.url}/sitemap.xml`,
  };
}

