import { describe, expect, it } from "vitest";
import { normalizeIndoPhone } from "./phone";

describe("normalizeIndoPhone", () => {
  it("normalizes local 08xx numbers with spaces or dashes to +628xx", () => {
    expect(normalizeIndoPhone("0812 3456-7890")).toBe("+6281234567890");
    expect(normalizeIndoPhone("08123456789")).toBe("+628123456789");
  });

  it("normalizes 628xx without plus sign to +628xx", () => {
    expect(normalizeIndoPhone("6281234567890")).toBe("+6281234567890");
  });

  it("preserves already valid international numbers and strips formatting", () => {
    expect(normalizeIndoPhone("+62 812-3456-7890")).toBe("+6281234567890");
    expect(normalizeIndoPhone("+1 (415) 555-0199")).toBe("+14155550199");
  });
});
