import { BRAND as brand } from "@/lib/brand.generated";

/** Public origin for canonical, Open Graph, robots and sitemap URLs. Set NEXT_PUBLIC_SITE_URL on deploy; the fallback
 *  is a placeholder domain, not the real one (none exists yet). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://example.com").replace(/\/$/, "");

/** Only verified facts from data/brand.json: name, positioning, branch names. */
export const SITE_TITLE = `${brand.name}: Saudi-style spicy broast in Karachi`;
export const SITE_DESCRIPTION = `${brand.positioning}. Two branches: ${brand.branches.map((b) => b.name).join(" and ")}. Order on Foodpanda.`;
