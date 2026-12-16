import { currentPath } from "@/lib/legacy-paths";

export function customerDestination(input: string | null | undefined) {
  if (!input) return "/orders";
  try {
    const u = new URL(currentPath(input), "https://acquafy.invalid");
    if (
      u.origin !== "https://acquafy.invalid" ||
      (!["/order", "/orders", "/leases", "/enrollment", "/home"].includes(
        u.pathname,
      ) &&
        // The page of one order (links in the order e-mails).
        !/^\/orders\/[0-9a-f-]{36}$/.test(u.pathname))
    )
      return "/orders";
    return u.pathname + u.search;
  } catch {
    return "/orders";
  }
}
