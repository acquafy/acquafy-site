// Endereço a partir do CEP ou código postal: /api/cep?pais=BR&codigo=01310100. Brasil pelo ViaCEP (rua, bairro, cidade e UF);
// outros países pelo Zippopotam (cidade e estado). A consulta sai do servidor e leva só o país e o código.
// Código que não existe: 404. Serviço fora do ar: 502. Nos dois casos o cliente preenche o endereço no formulário.
const get = async (url: string) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(5000), next: { revalidate: 86400 } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
};

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const country = q.get("pais") ?? "";
  const code = (q.get("codigo") ?? "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(country) || !/^[A-Z0-9][A-Z0-9 -]{1,9}$/.test(code)) return new Response(null, { status: 400 });
  try {
    if (country === "BR") {
      const digits = code.replace(/\D/g, "");
      if (digits.length !== 8) return new Response(null, { status: 400 });
      const d = await get(`https://viacep.com.br/ws/${digits}/json/`);
      if (!d || d.erro) return new Response(null, { status: 404 });
      return Response.json({ street: d.logradouro ?? "", district: d.bairro ?? "", city: d.localidade ?? "", state: d.uf ?? "" });
    }
    const d = await get(`https://api.zippopotam.us/${country.toLowerCase()}/${encodeURIComponent(code)}`);
    const places: Record<string, string>[] = d?.places ?? [];
    if (!places.length) return new Response(null, { status: 404 });
    // um código com várias cidades não diz qual é a do cliente
    const one = (key: string) => (new Set(places.map((p) => p[key])).size === 1 ? (places[0]![key] ?? "") : "");
    return Response.json({ street: "", district: "", city: one("place name"), state: one(country === "US" ? "state abbreviation" : "state") });
  } catch {
    return new Response(null, { status: 502 });
  }
}
