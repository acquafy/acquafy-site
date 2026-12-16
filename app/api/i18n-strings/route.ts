// TEMPORÁRIO (só desenvolvimento): lista todos os textos dos dados do site para montar os dicionários de idiomas.
import * as homeV2 from "@/lib/home-v2";
import * as banners from "@/lib/banners-v2";
import * as pages from "@/lib/pages-v2";
import * as lines from "@/lib/lines-v2";
import * as homeDoc from "@/lib/home-doc";
import * as checkin from "@/lib/checkin";
import * as catalog from "@/lib/catalog";
import * as network from "@/lib/network";
import * as specs from "@/lib/specs";
import * as pSobre from "@/lib/page-sobre";
import * as pSust from "@/lib/page-sustentabilidade";
import * as pPlat from "@/lib/page-plataforma";
import * as pParc from "@/lib/page-parceiros";
import * as pFilt from "@/lib/page-filtragem";
import * as pExp from "@/lib/page-expansao";
import * as pVoice from "@/lib/page-voice";

const SKIP = new Set(["href", "src", "img", "imgSm", "imgs", "icon", "id", "poster", "flag", "focus", "pos", "thumbs", "label3d", "colour", "color", "hex", "screen", "model", "code", "cat", "ratio", "frame", "cx", "cy", "gradient", "slug", "key"]);
export async function GET(req: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("off", { status: 404 });
  const out = new Map<string, string>();
  const seen = new WeakSet<object>();
  const pairs: Record<string, string> = {};
  const walk = (v: unknown, where: string) => {
    if (typeof v === "string") {
      if (/[A-Za-zÀ-ÿ]/.test(v) && !/^(\/|https?:|#|mailto:|tel:)/.test(v) && !/^[a-z0-9]*-[a-z0-9-]*$/.test(v) && !/^[a-z]*[0-9][a-z0-9]*$/.test(v) && !/^[\w-]+\.(webp|png|svg|jpg|mp4|glb)$/.test(v)) if (!out.has(v)) out.set(v, where);
      return;
    }
    if (!v || typeof v !== "object" || seen.has(v as object)) return;
    seen.add(v as object);
    if (Array.isArray(v)) v.forEach((x) => walk(x, where));
    else {
      const o = v as Record<string, unknown>;
      // modelos: números e tabela de especificações são montados por função
      if (typeof o.painel === "string" && typeof o.largura === "string") { walk(lines.stats(o as never), `${where}.stats`); walk(lines.specRows(o as never), `${where}.specRows`); }
      if (typeof o.accent === "string") for (const x of Object.values(o)) if (typeof x === "string" && x !== o.accent && x.includes(o.accent)) pairs[x] = o.accent;
      for (const [k, x] of Object.entries(o)) if (!SKIP.has(k)) walk(x, `${where}.${k}`);
    }
  };
  const mods = { homeV2, banners, pages, lines, homeDoc, checkin, catalog, network, specs, pSobre, pSust, pPlat, pParc, pFilt, pExp, pVoice };
  walk([checkin.filterSet(true), checkin.filterSet(false)], "checkin.filterSet");
  for (const [m, mod] of Object.entries(mods)) for (const [k, v] of Object.entries(mod)) walk(v, `${m}.${k}`);
  return Response.json(new URL(req.url).searchParams.has("pairs") ? pairs : Object.fromEntries(out));
}
