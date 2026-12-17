import type { MetadataRoute } from "next";
import { brand } from "@/data/brand";
import { profileUrl } from "@/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return [brand.url, profileUrl].map((url) => ({
    url,
    lastModified: brand.lastUpdated,
  }));
}
