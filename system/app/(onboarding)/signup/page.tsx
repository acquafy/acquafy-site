import Link from "next/link";
import { ActionForm } from "@/components/enrollment/ActionForm";
import { AUTH_LINK, AuthSplit } from "@/components/live/AuthSplit";
import { Consent, Field } from "@/components/live/Fields";
import { customerSignup } from "@/lib/orders/actions";
import { redirect } from "next/navigation";
import { LangProvider } from "@/components/providers/LangProvider";
import { getI18n, titled } from "@/lib/i18n-server";
import { serverClient } from "@/lib/live/data";
import { portalRole } from "@/lib/portal-access";
import { buyNow, requireFeature } from "@/lib/flags";
import { customerDestination } from "@/lib/orders/destination";

export const generateMetadata = titled("Criar Acquafy Account");

export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  await requireFeature(buyNow);
  const next = customerDestination((await searchParams).next);
  // Already signed in: straight to the orders, like the login (proxy.ts).
  if (portalRole((await (await serverClient()).auth.getUser()).data.user)) redirect(next);
  const { lang, dict, T } = await getI18n();
  const [consentBefore, consentAfter] = T("Li e aceito a {0}.").split("{0}");
  return (
    <LangProvider lang={lang} dict={dict}>
    <AuthSplit
      T={T}
      title={T("Criar Acquafy Account")}
      subtitle={T("Acompanhe pedidos, entregas, instalações e locações em um só lugar.")}
      footer={
        <Link className={AUTH_LINK} href={"/login?next=" + encodeURIComponent(next)}>
          {T("Já tenho conta · Entrar")}
        </Link>
      }
    >
      <ActionForm plain action={customerSignup} title={T("Seu cadastro")} submit={T("Criar conta")}>
        <input type="hidden" name="next" value={next} />
        <Field name="email" label={T("E-mail")} type="email" maxLength={254} autoComplete="email" placeholder="seu@email.com" />
        <Field name="password" label={T("Senha")} type="password" minLength={12} maxLength={128} autoComplete="new-password" hint={T("De 12 a 128 caracteres.")} />
        <Consent name="consent">
          {consentBefore}
          <a className="font-semibold text-brand hover:underline" href="/privacy" target="_blank" rel="noreferrer">
            {T("Política de Privacidade")}
          </a>
          {consentAfter}
        </Consent>
      </ActionForm>
    </AuthSplit>
    </LangProvider>
  );
}
