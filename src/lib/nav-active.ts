export type NavKey = "home" | "shop" | "brands" | "about" | "account" | "cart";

export function getActiveNavKey(pathname: string, hash = ""): NavKey | null {
  if (pathname.startsWith("/admin")) return null;
  if (pathname === "/cart" || pathname.startsWith("/checkout")) return "cart";
  if (pathname.startsWith("/shop")) return "shop";
  if (
    pathname.startsWith("/account") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/orders") ||
    pathname.startsWith("/pay")
  ) {
    return "account";
  }
  if (pathname === "/") {
    if (hash === "#brands") return "brands";
    if (hash === "#about") return "about";
    return "home";
  }
  return null;
}
