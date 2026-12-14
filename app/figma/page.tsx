import Header from "@/components/home/Header";
import Hero from "@/components/home/Hero";
import Produtos from "@/components/home/Produtos";
import Integracao from "@/components/home/Integracao";
import FirstSeries from "@/components/home/FirstSeries";
import Funcionalidades from "@/components/home/Funcionalidades";
import Purificadores from "@/components/home/Purificadores";
import Usos from "@/components/home/Usos";
import Footer from "@/components/home/Footer";

// Versão anterior da Home, para comparar: estrutura do Figma "Acquafy - SITE" com o conteúdo da Acquafy.
export default function Page() {
  return (
    <div className="font-montserrat text-[16px] leading-[normal] text-texto">
      <Header />
      <main>
        <Hero />
        <Produtos />
        <Integracao />
        <FirstSeries />
        <Funcionalidades />
        <Purificadores />
        <Usos />
      </main>
      <Footer />
    </div>
  );
}
