import type { MetadataRoute } from "next";
import { brand } from "@/data/brand";
import { consultingUrl } from "@/data/consulting";
import { profileUrl } from "@/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return [brand.url, consultingUrl, profileUrl].map((url) => ({
    url,
    lastModified: brand.lastUpdated,
  }));
}
