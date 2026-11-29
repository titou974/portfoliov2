import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://titouanhirsch.com" },
    { url: "https://titouanhirsch.com/developpeur-application-mobile" },
    { url: "https://titouanhirsch.com/blog" },
    ...getAllPosts().map((p) => ({
      url: `https://titouanhirsch.com/blog/${p.slug}`,
      lastModified: p.updated || p.date,
    })),
  ];
}
