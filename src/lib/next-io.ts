import { io } from "next/cache";

export async function waitForDynamicIo(): Promise<void> {
  try {
    await io();
  } catch {
    // No-op outside Next.js request/prerender runtime (e.g. Vitest).
  }
}
