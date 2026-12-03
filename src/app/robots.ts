import type { MetadataRoute } from "next";
import { configServer } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const sito = configServer().SITO_URL;
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/area", "/gestione", "/redazione", "/accedi", "/auth", "/api"] },
    sitemap: new URL("/sitemap.xml", sito).href,
  };
}
