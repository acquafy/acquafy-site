import { LangProvider } from "@/components/providers/LangProvider";
import { getI18n } from "@/lib/i18n-server";
import { buyNow, requireFeature } from "@/lib/flags";

// The flag is checked here, above loading.tsx: a notFound() thrown inside the streamed page would still answer 200.
export default async function OrderLayout({ children }: { children: React.ReactNode }) {
  await requireFeature(buyNow);
  const { lang, dict } = await getI18n();
  return (
    <LangProvider lang={lang} dict={dict}>
      {children}
    </LangProvider>
  );
}
