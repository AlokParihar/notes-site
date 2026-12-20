import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/search", "/search-index.json"] },
    sitemap: "https://notes-site-theta.vercel.app/sitemap.xml",
  };
}
