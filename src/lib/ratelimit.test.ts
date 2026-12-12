import { describe, expect, it } from "vitest";
import { rateLimit } from "./ratelimit";

describe("rateLimit", () => {
  it("allows up to max calls within window and blocks the next", async () => {
    const key = `otp:${Date.now()}:1`;
    expect(await rateLimit(key, 2, 60)).toBe(true);
    expect(await rateLimit(key, 2, 60)).toBe(true);
    expect(await rateLimit(key, 2, 60)).toBe(false);
  });

  it("resets after the window expires", async () => {
    const key = `otp:${Date.now()}:2`;
    let clock = 1000;
    const now = () => clock;
    expect(await rateLimit(key, 1, 10, now)).toBe(true);
    expect(await rateLimit(key, 1, 10, now)).toBe(false);
    clock += 11000;
    expect(await rateLimit(key, 1, 10, now)).toBe(true);
  });
});
