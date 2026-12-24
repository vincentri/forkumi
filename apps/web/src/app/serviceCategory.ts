import { fetchNextOptions } from "./cache-config";
import { FALLBACK_SERVICE_CATEGORIES } from "./fallback-content";

function apiOrigin(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/$/, "");
}

export type ServiceCategoryData = {
  id: string;
  name: string;
  tint: string;
  image: string | null;
  /** Icon shipped with the web app; only fallback content sets it. */
  bundledImage?: string;
  items: string[];
};

export async function getServiceCategories(locale: "id" | "en"): Promise<ServiceCategoryData[]> {
  try {
    const input = encodeURIComponent(JSON.stringify({ json: { locale } }));
    const response = await fetch(
      `${apiOrigin()}/api/trpc/public.serviceCategory.list?input=${input}`,
      fetchNextOptions(["public:serviceCategory"]),
    );
    if (!response.ok) {
      return FALLBACK_SERVICE_CATEGORIES[locale];
    }
    const payload = (await response.json()) as {
      result?: { data?: { json?: ServiceCategoryData[] } };
    };
    return payload.result?.data?.json ?? [];
  } catch {
    return FALLBACK_SERVICE_CATEGORIES[locale];
  }
}
