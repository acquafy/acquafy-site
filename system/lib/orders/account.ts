"use server";
import { serverClient } from "@/lib/live/data";
import { buyNow } from "@/lib/flags";
import { publicOrigin } from "@/lib/enrollment/server";
import { isLang } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { customerDestination } from "./destination";
import { normalizePhone } from "./address-formats";

/** What the customer types to open the account; kept in the account's own data and used to fill the next order. */
export type AccountDetails = { first_name: string; last_name: string; phone: string; /** Language of the form: the e-mail with the code goes out in it. */ lang?: string };
export type AccountError = "name" | "email" | "email_confirm" | "phone" | "send" | "code" | "closed";

const clean = (d: AccountDetails) => ({
  first_name: String(d.first_name ?? "").trim().slice(0, 80),
  last_name: String(d.last_name ?? "").trim().slice(0, 80),
  phone: normalizePhone("OTHER", String(d.phone ?? "").slice(0, 24)) ?? "",
  // The form says so above the card: by proceeding, the customer accepts contact about the order and product news.
  news: "yes",
});
/** Language kept in the account (the auth e-mails read it): the form's, else the visitor's. */
const langOf = async (d: AccountDetails) => (isLang(d.lang) ? d.lang : (await getI18n()).lang);

const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;

/**
 * Order form, when the customer presses "order": e-mails a 6-digit code. A new address becomes a customer account
 * (signup_kind "customer"); an existing one signs in. The code is typed on the same page, above the same button.
 */
export async function sendOrderCode(input: AccountDetails & { email: string; email_confirm: string; next: string }): Promise<{ error?: AccountError }> {
  if (!(await buyNow())) return { error: "closed" };
  const email = String(input.email ?? "").trim().toLowerCase();
  const details = clean(input);
  if (!details.first_name || !details.last_name) return { error: "name" };
  if (!validEmail(email)) return { error: "email" };
  if (String(input.email_confirm ?? "").trim().toLowerCase() !== email) return { error: "email_confirm" };
  if (!details.phone) return { error: "phone" };
  const { error } = await (await serverClient()).auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: { signup_kind: "customer", ...details, lang: await langOf(input) },
      // The e-mail carries the code and, with Supabase's default template, a link: both bring the customer back to this order.
      emailRedirectTo: publicOrigin() + "/app/auth/confirm?next=" + encodeURIComponent(customerDestination(String(input.next ?? "").replace(/&embed=1\b/, ""))),
    },
  });
  return error ? { error: "send" } : {};
}

/** Checks the code: the session cookie is set and the form goes on to place the order. */
export async function verifyOrderCode(input: AccountDetails & { email: string; code: string }): Promise<{ error?: AccountError }> {
  const email = String(input.email ?? "").trim().toLowerCase();
  const token = String(input.code ?? "").replace(/\D/g, "");
  if (!validEmail(email) || token.length !== 6) return { error: "code" };
  const { auth } = await serverClient();
  const { error } = await auth.verifyOtp({ email, token, type: "email" });
  if (error) return { error: "code" };
  // An account that already existed keeps its old data at sign-in: save what was typed now. Failing here only means typing it again.
  const details = clean(input);
  if (details.first_name && details.phone) await auth.updateUser({ data: { ...details, lang: await langOf(input) } }).catch(() => undefined);
  return {};
}

export type PostalResult = { street: string; district: string; city: string; state: string } | null;

/**
 * Address from the postal code: Brazil through ViaCEP (street, district, city, UF), the United States through Zippopotam
 * (city and state). On the server because the portal's CSP only allows its own origin; only the code is sent.
 */
export async function lookupPostal(country: "BR" | "US", code: string): Promise<PostalResult> {
  const digits = code.replace(/\D/g, "");
  if (country === "BR" ? digits.length !== 8 : digits.length < 5) return null;
  try {
    const url = country === "BR" ? `https://viacep.com.br/ws/${digits}/json/` : `https://api.zippopotam.us/us/${digits.slice(0, 5)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000), cache: "force-cache" });
    if (!res.ok) return null;
    const data = await res.json();
    if (country === "US") {
      const place = data.places?.[0];
      return place ? { street: "", district: "", city: String(place["place name"] ?? ""), state: String(place["state abbreviation"] ?? "") } : null;
    }
    if (data.erro) return null;
    return { street: String(data.logradouro ?? ""), district: String(data.bairro ?? ""), city: String(data.localidade ?? ""), state: String(data.uf ?? "") };
  } catch {
    return null;
  }
}
