import type { Metadata } from "next";
import Header from "@/components/site/Header";
import { Footer } from "@/components/site/Blocks";
import ProductDemo from "@/components/demo/ProductDemo";
import { DEMO } from "@/lib/demo";

// Página demo: o produto em 3D conduzido pela rolagem, com as informações aparecendo por capítulo.
// Página à parte (não está no menu); cabeçalho e rodapé são os do site.

export const metadata: Metadata = { title: "Demo 3D — Acquafy", robots: { index: false } };

export default function Page() {
  return (
    <>
      <Header />
      {/* O rodapé fica fechado: só abre pelo botão no fim das versões */}
      <ProductDemo products={DEMO}>
        <Footer />
      </ProductDemo>
    </>
  );
}
