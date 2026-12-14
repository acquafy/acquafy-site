import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { notFound } from "next/navigation";
import FlowHeader from "@/components/checkin/FlowHeader";
import Configurator from "@/components/checkin/Configurator";
import { FAMILIES, familyBySlug } from "@/lib/checkin";

// Check-in (etapa 1 da compra): /buy/checkin-<família>?modelo=<versão>&cor=<cor>&pagamento=locacao|compra
// Mesmo endereço e mesma função do check-in do site atual; o pedido segue para a Acquafy Account.

export const dynamicParams = false;

export function generateStaticParams() {
  return FAMILIES.map((f) => ({ produto: `checkin-${f.slug}` }));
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
  const f = familyBySlug((await params).produto.replace(/^checkin-/, ""));
  if (!f) notFound();
  const T = await getT();
  return (
    <>
      <FlowHeader step={1} />
      <main className="pt-[56px]">
        <Configurator family={T(f)} />
      </main>
    </>
  );
}
