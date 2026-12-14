import Header from "./Header";
import { Footer } from "./Sections";
import SnapSections from "./SnapSections";

/** Moldura das páginas V2: cabeçalho fixo de 64, conteúdo e rodapé. */
export default function Page({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="pt-[56px]">{children}</main>
      <Footer />
      <SnapSections />
    </>
  );
}
