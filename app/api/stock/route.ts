import { old } from "@/lib/site";

// Disponibilidade dos produtos: repassa o estoque do portal (Acquafy Account, site atual).
// O check-in chama esta rota no mesmo endereço, sem depender de CORS entre os dois sites.
// Sem resposta do portal, devolve 204 e o check-in simplesmente não mostra a linha de disponibilidade.
export async function GET(req: Request) {
  try {
    const r = await fetch(new URL(old("/app/api/stock"), req.url), { cache: "no-store" });
    if (!r.ok) return new Response(null, { status: 204 });
    return Response.json(await r.json());
  } catch {
    return new Response(null, { status: 204 });
  }
}
