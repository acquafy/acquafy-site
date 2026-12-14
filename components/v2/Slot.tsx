// Espaço de imagem da Home V2. Com `src`, mostra a imagem; sem `src`, um fundo azul-claro suave
// (as imagens finais entram por partes, sem mudar o layout).
export default function Slot({ src, label, className = "", fit = "cover" }: { src?: string; label: string; className?: string; fit?: "cover" | "contain" }) {
  if (src) return <img alt="" src={src} loading="lazy" className={`${className} ${fit === "cover" ? "object-cover" : "object-contain"}`} />;
  return (
    <div
      aria-hidden
      data-placeholder={label}
      className={`${className} bg-[radial-gradient(120%_90%_at_80%_20%,#ffffff_0%,#eaf2fd_45%,#dce8f8_100%)]`}
    />
  );
}
