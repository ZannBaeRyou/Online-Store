import { describe, expect, it } from "vitest";
import { sanitizeNextPath } from "./safe-next";

describe("sanitizeNextPath", () => {
  it("allows relative app paths", () => {
    expect(sanitizeNextPath("/shop/wooting-80he?add=prod-17")).toBe("/shop/wooting-80he?add=prod-17");
  });

  it("blocks external or protocol-relative redirects", () => {
    expect(sanitizeNextPath("https://evil.com")).toBe("/");
    expect(sanitizeNextPath("//evil.com")).toBe("/");
    expect(sanitizeNextPath("/\\evil.com")).toBe("/");
  });
});
