// app/(auth)/login/page.tsx
import Link from "next/link";
import { buyNow } from "@/lib/flags";
import { customerDestination } from "@/lib/orders/destination";
import { LangMenu } from "@/components/flow/LangMenu";
import { LangProvider } from "@/components/providers/LangProvider";
import { getI18n, titled } from "@/lib/i18n-server";
import { LoginBrandPanel } from "@/components/sections/LoginBrandPanel";
import { LoginForm } from "@/components/sections/LoginForm";

export const generateMetadata = titled("Entrar");

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = (await searchParams).next;
  const signup = await buyNow();
  const { lang, dict, T } = await getI18n();
  const destination = next
    ? customerDestination(next.startsWith("/") ? next : "/" + next)
    : undefined;
  return (
    <LangProvider lang={lang} dict={dict}>
    <main
      id="conteudo"
      className="flow flow-auth relative min-h-dvh lg:grid lg:grid-cols-2"
    >
      <LoginBrandPanel T={T} />
      <LangMenu className="!absolute end-4 top-4 z-40 lg:end-10 lg:top-8" />
      <div className="flex justify-center px-4 pt-6 pb-10 lg:items-center lg:px-10 lg:py-10">
        <div>
          <LoginForm destination={destination} />
          {signup && (
            <p className="mt-4 text-center text-[14.5px] text-ink-soft">
              <Link
                className="rounded-md font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                href={"/signup?next=" + encodeURIComponent(destination ?? "/orders")}
              >
                {T("Novo cliente? Crie sua Acquafy Account")}
              </Link>
            </p>
          )}
        </div>
      </div>
    </main>
    </LangProvider>
  );
}
