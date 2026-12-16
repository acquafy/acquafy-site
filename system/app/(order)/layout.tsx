// app/(order)/layout.tsx
//
// One order's page (/orders/<id>) in the purchase-flow frame with the product on the left. It sits outside the
// (portal) group because that group's frame is a single column; the providers are the same.
import { LangProvider } from "@/components/providers/LangProvider";
import { accountI18n } from "@/lib/i18n-server";
import { PortalProviders } from "@/components/providers/PortalProviders";

export default async function OrderLayout({ children }: { children: React.ReactNode }) {
  const { lang, dict } = await accountI18n();
  return (
    <LangProvider lang={lang} dict={dict}>
      <PortalProviders currency="USD">{children}</PortalProviders>
    </LangProvider>
  );
}
