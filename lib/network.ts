// Acquafy Global Network — dados do mapa da home (Tela 11).
// SIMULAÇÃO: só a sede é real (lib/company.ts do site atual). Os demais pontos são de demonstração, em cidades
// reais com coordenadas reais, para validar o visual e a interação. Quando a rede real existir, troca-se POINTS pela
// fonte oficial (e o mapa aberto pelo Google Maps JavaScript API, como na Tesla), mantendo lat/lng.

export type CatId = "media" | "hidratacao" | "showroom" | "distribuidor" | "parceiro" | "suporte";
export type Point = { id: string; cat: CatId | "sede"; name: string; city: string; country: string; lat: number; lng: number };

export const SIMULATED = true;

// cores da mesma família (azuis), próximas mas distinguíveis; ícone característico de cada tipo de local
export const CATS: { id: CatId; label: string; short?: string; color: string; icon: string }[] = [
  { id: "media", label: "Neo Media em operação", short: "Neo Media", color: "#0233c3", icon: "screen" },
  { id: "hidratacao", label: "Pontos de hidratação", short: "Hidratação", color: "#0b8fd0", icon: "drop" },
  { id: "showroom", label: "Showrooms", color: "#0b2a6b", icon: "store" },
  { id: "distribuidor", label: "Distribuidores", color: "#4b5fd6", icon: "truck" },
  { id: "parceiro", label: "Parceiros", color: "#0e8a8f", icon: "handshake" },
  { id: "suporte", label: "Suporte", color: "#56739a", icon: "support" },
];
export const SEDE = { id: "sede", label: "Sede Acquafy", color: "#0233c3", icon: "building" };
export const catOf = (c: Point["cat"]) => (c === "sede" ? SEDE : CATS.find((k) => k.id === c)!);

// tipo de local genérico por categoria (sem nomes de empresas reais)
const PLACE: Record<CatId, string> = {
  media: "Neo Media",
  hidratacao: "Ponto de hidratação",
  showroom: "Showroom Acquafy",
  distribuidor: "Distribuidor Acquafy",
  parceiro: "Parceiro Acquafy",
  suporte: "Centro de suporte",
};

const SIM: [CatId, string, string, number, number, string?][] = [
  // Estados Unidos e Canadá
  ["media", "Miami", "Estados Unidos", 25.7617, -80.1918, "Aeroporto"],
  ["hidratacao", "Tampa", "Estados Unidos", 27.9506, -82.4572, "Academia"],
  ["distribuidor", "Atlanta", "Estados Unidos", 33.749, -84.388],
  ["media", "Nova York", "Estados Unidos", 40.7128, -74.006, "Estação"],
  ["parceiro", "Boston", "Estados Unidos", 42.3601, -71.0589],
  ["showroom", "Chicago", "Estados Unidos", 41.8781, -87.6298],
  ["distribuidor", "Dallas", "Estados Unidos", 32.7767, -96.797],
  ["hidratacao", "Houston", "Estados Unidos", 29.7604, -95.3698, "Universidade"],
  ["showroom", "Los Angeles", "Estados Unidos", 34.0522, -118.2437],
  ["media", "San Francisco", "Estados Unidos", 37.7749, -122.4194, "Shopping"],
  ["parceiro", "Seattle", "Estados Unidos", 47.6062, -122.3321],
  ["suporte", "Denver", "Estados Unidos", 39.7392, -104.9903],
  ["hidratacao", "Phoenix", "Estados Unidos", 33.4484, -112.074, "Hospital"],
  ["media", "Washington", "Estados Unidos", 38.9072, -77.0369, "Aeroporto"],
  ["parceiro", "Toronto", "Canadá", 43.6532, -79.3832],
  ["distribuidor", "Cidade do México", "México", 19.4326, -99.1332],
  // América do Sul
  ["showroom", "São Paulo", "Brasil", -23.5505, -46.6333],
  ["media", "São Paulo", "Brasil", -23.6273, -46.6566, "Aeroporto"],
  ["media", "Rio de Janeiro", "Brasil", -22.9068, -43.1729, "Shopping"],
  ["hidratacao", "Belo Horizonte", "Brasil", -19.9167, -43.9345, "Academia"],
  ["distribuidor", "Curitiba", "Brasil", -25.4284, -49.2733],
  ["parceiro", "Porto Alegre", "Brasil", -30.0346, -51.2177],
  ["suporte", "Brasília", "Brasil", -15.7939, -47.8828],
  ["hidratacao", "Salvador", "Brasil", -12.9777, -38.5016, "Universidade"],
  ["media", "Recife", "Brasil", -8.0476, -34.877, "Shopping"],
  ["parceiro", "Fortaleza", "Brasil", -3.7319, -38.5267],
  ["hidratacao", "Florianópolis", "Brasil", -27.5954, -48.548, "Academia"],
  ["distribuidor", "Buenos Aires", "Argentina", -34.6037, -58.3816],
  ["parceiro", "Santiago", "Chile", -33.4489, -70.6693],
  ["parceiro", "Bogotá", "Colômbia", 4.711, -74.0721],
  ["hidratacao", "Lima", "Peru", -12.0464, -77.0428, "Hospital"],
  ["media", "Montevidéu", "Uruguai", -34.9011, -56.1645, "Aeroporto"],
  // Europa
  ["showroom", "Lisboa", "Portugal", 38.7223, -9.1393],
  ["hidratacao", "Porto", "Portugal", 41.1579, -8.6291, "Universidade"],
  ["distribuidor", "Madri", "Espanha", 40.4168, -3.7038],
  ["media", "Barcelona", "Espanha", 41.3874, 2.1686, "Estação"],
  ["parceiro", "Paris", "França", 48.8566, 2.3522],
  ["media", "Londres", "Reino Unido", 51.5074, -0.1278, "Aeroporto"],
  ["showroom", "Milão", "Itália", 45.4642, 9.19],
  ["hidratacao", "Roma", "Itália", 41.9028, 12.4964, "Academia"],
  ["parceiro", "Berlim", "Alemanha", 52.52, 13.405],
  ["suporte", "Amsterdã", "Países Baixos", 52.3676, 4.9041],
  ["hidratacao", "Zurique", "Suíça", 47.3769, 8.5417, "Hospital"],
  // Oriente Médio e África
  ["showroom", "Dubai", "Emirados Árabes Unidos", 25.2048, 55.2708],
  ["media", "Abu Dhabi", "Emirados Árabes Unidos", 24.4539, 54.3773, "Aeroporto"],
  ["distribuidor", "Riad", "Arábia Saudita", 24.7136, 46.6753],
  ["hidratacao", "Doha", "Catar", 25.2854, 51.531, "Shopping"],
  ["media", "Cairo", "Egito", 30.0444, 31.2357, "Shopping"],
  ["parceiro", "Lagos", "Nigéria", 6.5244, 3.3792],
  ["hidratacao", "Nairóbi", "Quênia", -1.2921, 36.8219, "Universidade"],
  ["distribuidor", "Joanesburgo", "África do Sul", -26.2041, 28.0473],
  ["hidratacao", "Cidade do Cabo", "África do Sul", -33.9249, 18.4241, "Academia"],
  // Ásia e Oceania
  ["parceiro", "Taipé", "Taiwan", 25.033, 121.5654],
  ["media", "Hong Kong", "China", 22.3193, 114.1694, "Estação"],
  ["hidratacao", "Singapura", "Singapura", 1.3521, 103.8198, "Aeroporto"],
  ["showroom", "Tóquio", "Japão", 35.6762, 139.6503],
  ["parceiro", "Seul", "Coreia do Sul", 37.5665, 126.978],
  ["distribuidor", "Xangai", "China", 31.2304, 121.4737],
  ["distribuidor", "Mumbai", "Índia", 19.076, 72.8777],
  ["hidratacao", "Bangkok", "Tailândia", 13.7563, 100.5018, "Shopping"],
  ["distribuidor", "Sydney", "Austrália", -33.8688, 151.2093],
  ["media", "Melbourne", "Austrália", -37.8136, 144.9631, "Aeroporto"],
  ["suporte", "Perth", "Austrália", -31.9505, 115.8605],
];

export const POINTS: Point[] = [
  // real: Acquafy Corporation, 6314 Kingspointe Pkwy Ste 3, Orlando, FL 32819 (lib/company.ts do site atual)
  { id: "sede", cat: "sede", name: "Sede Acquafy", city: "Orlando, FL", country: "Estados Unidos", lat: 28.4506, lng: -81.4581 },
  ...SIM.map(([cat, city, country, lat, lng, place], i) => ({
    id: `p${i}`,
    cat,
    name: place ? `${PLACE[cat]} · ${place}` : PLACE[cat],
    city,
    country,
    lat,
    lng,
  })),
];
