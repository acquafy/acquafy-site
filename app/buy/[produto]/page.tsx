import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { notFound, permanentRedirect } from "next/navigation";
import FlowHeader from "@/components/checkin/FlowHeader";
import CheckinProduct from "@/components/checkin/CheckinProduct";
import { FAMILIES, familyBySlug } from "@/lib/checkin";

// Check-in (etapa 1 da compra): /buy/checkin-<família>?modelo=<versão>&cor=<cor>&pagamento=locacao|compra
// Mesmo endereço e mesma função do check-in do site atual; o pedido segue para a Acquafy Account.

export const dynamicParams = false;

export function generateStaticParams() {
  // também o endereço por modelo (checkin-neo-fit), usado pelo "voltar" do pedido no portal: leva à família com o modelo escolhido
  const slugs = new Set(FAMILIES.flatMap((f) => [f.slug, ...f.variants.map((v) => v.id)]));
  return [...slugs].map((s) => ({ produto: `checkin-${s}` }));
}

export async function generateMetadata({ params }: { params: Promise<{ produto: string }> }): Promise<Metadata> {
  const f = familyBySlug((await params).produto.replace(/^checkin-/, ""));
  if (!f) return {};
  const T = await getT();
  return {
    title: T("{title} — Encomendar · Acquafy").replace("{title}", T(f.title)),
    description: T("Compre o {title}: {subtitle}. Filtros premium, App Acquafy, UV LED.").replace("{title}", T(f.title)).replace("{subtitle}", T(f.subtitle)),
  };
}

export default async function Page({ params }: { params: Promise<{ produto: string }> }) {
  const slug = (await params).produto.replace(/^checkin-/, "");
  const f = familyBySlug(slug);
  if (!f) {
    const fam = FAMILIES.find((x) => x.variants.some((v) => v.id === slug));
    if (fam) permanentRedirect(`/buy/checkin-${fam.slug}?modelo=${slug}`);
    notFound();
  }
  const T = await getT();
  return (
    <>
      <FlowHeader step={1} />
      <main className="pt-[56px]">
        <CheckinProduct key={slug} slug={slug} />
      </main>
    </>
  );
}
