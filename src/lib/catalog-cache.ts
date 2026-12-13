import { cacheTag, revalidateTag } from "next/cache";

export function tagCatalog(): void {
  try {
    cacheTag("catalog");
  } catch {
    // No-op outside Next.js runtime (e.g. Vitest).
  }
}

export function invalidateCatalog(): void {
  try {
    revalidateTag("catalog", "max");
  } catch {
    // No-op outside Next.js runtime (e.g. Vitest).
  }
}
