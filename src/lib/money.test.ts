import { describe, expect, it } from "vitest";
import { formatIDR } from "./money";

describe("formatIDR", () => {
  it("formats with Rp prefix and dot separators", () => {
    expect(formatIDR(1250000)).toBe("Rp 1.250.000");
  });
  it("formats zero", () => {
    expect(formatIDR(0)).toBe("Rp 0");
  });
});
