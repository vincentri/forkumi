import { fetchNextOptions } from "./cache-config.ts";

export type FrontPageSettings = Record<string, string>;

export const DEFAULT_TITLE = "Forkumi";
export const DEFAULT_DESCRIPTION = "Forkumi design subscription website";

const ABSOLUTE_ASSET_PATTERN = /^(https?:|data:|blob:)/;
const MANAGED_ASSET_PATTERN = /^\/?(uploads|defaults|assets)\//;

/** Last published CMS values, used only while the API is unavailable. Page copy has its own defaults. */
const FALLBACK_SETTINGS: Record<"id" | "en", FrontPageSettings> = {
  id: {
    homeFeaturedPortfolioId: "fallback-jajanpedia",
    homePageSeoMetaTitle: "Jasa Desain Grafis Langganan Unlimited | Forkumi",
    homePageSeoMetaDescription:
      "Desain unlimited buat startup & UMKM, 2–4 request aktif sekaligus: branding, sosial media, UI/UX. Desain pertama ≤24 jam, harga tetap, tanpa kontrak.",
  },
  en: {
    homeFeaturedPortfolioId: "fallback-jajanpedia",
    homePageSeoMetaTitle: "Unlimited Design Subscription for Startups & SMEs | Forkumi",
    homePageSeoMetaDescription:
      "One flat monthly price, unlimited requests (2–4 active at a time) & revisions. Branding, social media & UI/UX delivered in 24h. Pause anytime.",
    contactWhatsappUrl:
      "https://wa.me/6580892716?text=Hi%20Forkumi!%20I%27m%20interested%20in%20your%20design%20subscription.",
  },
};

/** Bundled with the web app, so it renders even when the API or CMS settings are unavailable. */
export const BRAND_MARK_FALLBACK = "/assets/img/logo.svg";

function apiOrigin(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/$/, "");
}

function storageOrigin(): string {
  return (process.env.NEXT_PUBLIC_STORAGE_BASE_URL ?? apiOrigin()).replace(/\/$/, "");
}

export function normalizeLocale(locale: string): "id" | "en" {
  return locale === "en" ? "en" : "id";
}

export function firstValue(...values: Array<string | null | undefined>): string | undefined {
  return values.find((value) => typeof value === "string" && value.trim().length > 0)?.trim();
}

export const WHATSAPP_FALLBACK =
  "https://wa.me/6580892716?text=Halo%20Forkumi!%20Saya%20tertarik%20dengan%20layanan%20desain%20langganan.";

export const INSTAGRAM_FALLBACK = "https://www.instagram.com/forkumi.design/";
export const PHONE_FALLBACK = "tel:+6580892716";
export const EMAIL_FALLBACK = "mailto:linkforkumi@gmail.com";

function isHref(value: string): boolean {
  return /^(https?:|mailto:|tel:)/.test(value);
}

export function safeHref(value: string | null | undefined, fallback: string): string {
  const v = firstValue(value);
  return v && isHref(v) ? v : fallback;
}

/**
 * CMS hrefs like "packages" are meant relative to the locale root. Browsers resolve
 * them against the current page (/en/packages/ + "packages" = /en/packages/packages/),
 * and crawlers don't run SoftNavInterceptor, so make them absolute paths up front.
 */
export function localeHref(locale: "id" | "en", href: string): string {
  if (/^([a-z][a-z\d+.-]*:|\/|#)/i.test(href)) return href;
  const [path, rest = ""] = href.replace(/^(\.\.?\/)+/, "").split(/(?=[?#])/);
  const slug = path.replace(/^\.\.?$/, "").replace(/\/$/, "");
  return `/${locale}/${slug ? `${slug}/` : ""}${rest}`;
}

export function resolveAssetUrl(value: string | null | undefined): string | undefined {
  const asset = firstValue(value);
  if (!asset) {
    return undefined;
  }
  if (ABSOLUTE_ASSET_PATTERN.test(asset)) {
    return asset;
  }
  if (MANAGED_ASSET_PATTERN.test(asset)) {
    return `${storageOrigin()}/${asset.replace(/^\/+/, "")}`;
  }
  if (asset.startsWith("/")) {
    return asset;
  }

  return undefined;
}

export async function getFrontPageSettings(locale: "id" | "en"): Promise<FrontPageSettings> {
  try {
    const input = encodeURIComponent(JSON.stringify({ json: { locale } }));
    const response = await fetch(
      `${apiOrigin()}/api/trpc/public.frontPageSettings.get?input=${input}`,
      fetchNextOptions(["public:frontPageSettings"]),
    );

    if (!response.ok) {
      return FALLBACK_SETTINGS[locale];
    }

    const payload = (await response.json()) as {
      result?: { data?: { json?: FrontPageSettings } };
    };

    return payload.result?.data?.json ?? {};
  } catch {
    return FALLBACK_SETTINGS[locale];
  }
}
