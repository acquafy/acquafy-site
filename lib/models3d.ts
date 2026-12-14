// Modelo 3D de cada recorte de produto usado nas páginas (public/demo/models) e a tela que aparece nele.
// Os Essentials usam o painel que já vem no arquivo; os Premium e o Media, as telas das fotos do site (public/demo/screens).

export type Model3D = { url: string; screen?: string | null };

const M = (name: string, screen: string | null = null): Model3D => ({ url: `/demo/models/${name}.glb`, screen });

// Painéis de cada versão (ACQ - MATERIAIS DE SUPORTE/TELAS/PAINEL + APP): 6X1 = padrão, 7X1 = SPARK (com gás),
// 7X1H = só hidrogênio (Smart H₂), 8X1 = SPARK H₂. As versões das linhas Ultra e Max trocam de painel (sufixo -spark / -spark-h2).
export const PANEL = { p6: "/demo/screens/panel-6x1.webp", p7: "/demo/screens/panel-7x1.webp", p7h: "/demo/screens/panel-7x1h.webp", p8: "/demo/screens/panel-8x1.webp" };
/** Painel da versão (sufixo "", "-spark" ou "-spark-h2") de um modelo com painel; o Smart H₂ tem o seu (hidrogênio). */
export const panelFor = (base: string, suf: string): string => (base === PANEL.p7h ? PANEL.p7h : suf === "-spark-h2" ? PANEL.p8 : suf === "-spark" ? PANEL.p7 : base);

const BY_CUTOUT: Record<string, Model3D> = {
  "/img/p/neo-up.webp": M("neo-up"),
  "/img/p/neo-fit.webp": M("neo-fit", PANEL.p6),
  // TOUCH, PLUS e SMART H₂ são o mesmo corpo (N800); o nome no pé de cada um vem da página
  "/img/p/neo-touch.webp": M("neo-n800", PANEL.p6),
  "/img/p/neo-plus.webp": M("neo-n800", PANEL.p6),
  "/img/p/neo-smart-h2.webp": M("neo-n800", PANEL.p7h),
  "/img/p/neo-ultra.webp": M("neo-ultra", PANEL.p6),
  "/img/p/neo-max.webp": M("neo-max", PANEL.p6),
  "/img/p/neo-prestige.webp": M("neo-prestige", "/demo/screens/premium.webp"),
  "/img/p/neo-prime.webp": M("neo-prime", "/demo/screens/premium.webp"),
  "/img/p/neo-infinity.webp": M("neo-infinity", "/demo/screens/premium.webp"),
  "/site/acquafy-media-totem.webp": M("neo-media", "/demo/screens/media.webp"),
  // Neo Media na página da Linha Platinum (recorte do Explore)
  "/img/p/acquafy-media.webp": M("neo-media", "/demo/screens/media.webp"),
};

/** Modelo 3D do recorte, quando existe (filtros e acessórios continuam em foto). */
export const model3d = (cutout: string): Model3D | undefined => BY_CUTOUT[cutout];
