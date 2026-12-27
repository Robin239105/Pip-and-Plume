import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { getServices } from "@/lib/services";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices();
  return [
    "", "/services", "/how-it-works", "/guides", "/about", "/faq", "/contact", "/policies", "/book", "/play",
    ...services.map((s) => `/services/${s.slug}`),
    ...guides.map((g) => `/guides/${g.slug}`),
  ].map((path) => ({ url: site.url + path }));
}
