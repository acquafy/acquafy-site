# Roteiro do novo site (V2)

Base: **ACQUAFY_Projeto_Novo_Website_Documentacao_Completa.docx** (v2.0, nov/2026). Por cima dele, as imagens de
`ACQ - MATERIAIS DE SUPORTE\SITE NEW V2\IMAGENS BASE`. Situação em 30/11/2026 (item 1 atualizado).

Legenda: ✅ feito · 🟡 feito em parte / precisa ajuste · ⬜ falta · ⏸ só depois de validar (não publicar antes)

---

## 0. Decisões já tomadas

- **Páginas de linha e de família**, como pede o documento (seção 13): cada linha tem a sua página e cada família
  física também. As versões Standard, SPARK e SPARK H₂ são escolhidas dentro da página da família (não há página por
  versão).
- Só ficam clicáveis as páginas feitas a partir das imagens: home, 3 linhas, Corporate Media e Voice + AI
  (lista em `components/v2/A.tsx`). O resto aparece em cinza claro.
- Nomes do documento: Neo Essentials, Neo Professional, Neo Premium, Neo Media, Acquafy Corporate Media.
- Ícones só dos bancos livres do sistema de ícones (Hugeicons etc.).

## 1. Ajustes de regra no que já existe (rápido, sem imagem nova)

- ✅ Descritor institucional **"The Global Smart Water Platform"** no título da home e no rodapé.
- ✅ Assinatura **"Pure Water. Full Life."** no rodapé (documento, tela 14).
- ✅ Botões do documento: "Faça seu pedido" / "Saiba mais"; nos banners de linha "Explore os modelos" (+ "Compare
  produtos" nas páginas de linha); Corporate Media "Conheça as soluções" / "Solicite uma proposta"; Voice "Veja em ação".
- ✅ **Voice** marcado como recurso futuro: selo "Em desenvolvimento" no bloco da home e na página `/voice-ai`,
  "(em desenvolvimento)" nas faixas e modelos "previstos". ⏸ Tirar da versão pública ou liberar só após validação.
- ✅ **Neo UP** revisado: nenhum texto atribui a ele painel, Wi-Fi, voz ou temperaturas.
- 🟡 **Banner Neo UP** criado como 1º slide da home, com o texto e o preço do documento (US$ 400 ou US$ 40/mês).
  Falta definir a moeda por região (o site atual mostra R$).
- ⬜ Cabeçalho: o documento pede **suporte (?), globo (país/idioma) e conta** à direita; hoje há busca, "BR",
  conta e "Comprar Agora". Decidir com você.

## 2. Cabeçalho e navegação (documento, seção 02)

- ✅ Menu: Essentials, Professional, Premium, Corporate Media, WaaS, Tecnologia, Descubra, Loja.
- 🟡 Menus das linhas: o documento pede **painéis visuais com foto, nome, "Conheça" e "Faça seu pedido"**; hoje são listas.
- ⬜ País independente do idioma (preço, moeda, termos, entrega por região) e escolha guardada.
- ⬜ Redirecionar as rotas antigas do site atual para as novas.

## 3. Home — as 14 telas do documento (seção 07)

✅ A home segue a **ordem do documento** (seção 07, pág. 8). As imagens de referência dão só a linguagem visual.
Textos em `lib/home-doc.ts`; seções em `components/v2/HomeDoc.tsx`.

| Tela | Documento | Hoje |
|---|---|---|
| 01 | Banners: Neo UP, Essentials, Professional, Premium, Voice | ✅ 5 slides nessa ordem, com a faixa de destaques no rodapé |
| 02 | Voice + AI: texto à esquerda, vídeo à direita | ✅ selo "Recurso em desenvolvimento" · falta o vídeo |
| 03 | Neo Essentials: carrossel com 2 banners por vez (5 famílias) | ✅ falta foto de ambiente de cada família |
| 04 | Acquafy WaaS: compra US$ 400 / US$ 40/mês | ✅ falta o vídeo comercial |
| 05 | Neo Professional: 2 banners grandes (ULTRA e MAX) | ✅ falta foto de ambiente |
| 06 | Neo Premium: 3 famílias + link "Soluções para empresas" | ✅ falta foto de ambiente |
| 07 | Acquafy App: 5 módulos + lojas | ✅ falta o vídeo |
| 08 | Experiência com a água (tipos e temperaturas) | ✅ falta o vídeo |
| 09 | Filtragem: 4 estágios | ✅ falta a animação 3D |
| 10 | Acquafy Corporate Media | ✅ falta o vídeo |
| 11 | Global Network | 🟡 selo "Mapa em preparação" · ⏸ mapa só com dados reais |
| 12 | Filtros e acessórios: 2 banners lado a lado | ✅ |
| 13 | Parceiros: um banner, sem os quadros de níveis | ✅ falta imagem |
| 14 | Rodapé | ✅ padrão do site atual |
| Fixa | Barra Acquafy AI (pergunta + "Faça seu pedido") | ⏸ só com a integração validada |

Links das telas para páginas ainda não feitas (WaaS, App, Tecnologia, Rede, Parceiros, Loja) ficam em cinza até existirem.

## 4. Páginas de linha (seções 03, 04, 05)

- ✅ Essentials, Professional, Premium (pelas imagens).
- ⬜ **Comparador** em cada linha (documento pede), usando a mesma fonte de especificações do configurador.
- 🟡 "Saiba mais" dos modelos hoje vai para a demo 3D; passa para a página da família quando ela existir (item 4b).
- ⬜ Conferir fichas técnicas por modelo antes de publicar (refrigeração, capacidade, painel de cada versão).

## 4b. Páginas de família (seção 13)

Onze páginas, uma por família física: **Essentials** — Neo UP, Neo FIT, Neo TOUCH, Neo PLUS, Neo SMART H₂ ·
**Professional** — Neo ULTRA, Neo MAX · **Premium** — Neo INFINITY, Neo PRESTIGE, Neo PRIME · **Neo Media** (dentro de
Corporate Media). ⬜ Todas faltam; aguardam a imagem de referência da página de família.

Estrutura de cada uma, na ordem do documento:

1. Hero: nome, imagem/vídeo em ambiente real, preço regional e botões
2. Demonstração: vídeo do equipamento funcionando
3. Diferenciais e uso recomendado
4. Tipos de água, volumes e temperaturas (conforme a versão)
5. Painel e controles, quando houver
6. App, AI, Voice e IoT — só o que o modelo realmente tem
7. Filtragem: sistema, estágios, vida útil e reposição
8. Integração com geladeira e requisitos de instalação
9. Cores e acabamentos reais, com os ângulos disponíveis
10. Versões Standard, SPARK e SPARK H₂, quando oferecidas
11. Dimensões, capacidade, energia, alimentação de água e especificações
12. Instalação, manutenção, manuais e vídeos de suporte
13. Garantia, assistência e perguntas frequentes
14. Comparador entre famílias e versões
15. Modalidades: Cash, WaaS ou Corporate Media, quando elegível
16. Botão de configuração e pedido, com o resumo das condições

Quando existirem, o "Saiba mais" dos cartões de modelo nas páginas de linha passa a abrir a página da família
(hoje vai para a demo 3D).

## 5. Páginas complementares (seção 14)

| Página | Situação |
|---|---|
| Acquafy Corporate Media | ✅ (imagem) · validar preços US$ 200/400/500 e se são públicos; separar uso interno × publicitário |
| Neo Media / Media Network | ⬜ página própria dentro de Corporate Media |
| Acquafy Voice + AI | ✅ (imagem) · ⏸ marcar Voice como futuro |
| Acquafy WaaS | ⬜ |
| Acquafy App / AI | ⬜ (telas reais do app do cliente, nunca o painel administrativo) |
| Tecnologia e filtragem | ⬜ |
| Sobre a Acquafy / Platform | ⬜ |
| Global Network | ⏸ só com dados reais |
| Programa de parceiros (Silver, Gold, Platinum + formulário) | ⬜ |
| Loja (purificadores, filtros, acessórios) e comparador | ⬜ |
| Suporte | ⬜ (hoje no site atual) |
| Minha conta | continua no portal atual |
| Políticas e termos | ⬜ (hoje no site atual) |

## 6. Compra e ativação (seção 15)

- 🟡 Configurador/check-in: existe (`/buy/checkin-…`) na linguagem Tesla; refazer pela imagem
  **NEO ESSENTIALS - BUY SETUP** e reaproveitar o fluxo do site atual (pedido, conta, pagamento, app).
- ⬜ CEP/país, disponibilidade e estimativa de entrega no configurador.
- ⬜ Registro por número de série e ativação (Neo UP sem ativação eletrônica) — depende do portal/app.

## 7. Imagens e vídeos (seção 16)

- ⬜ Fotos de ambiente para todos os espaços reservados (banners, cards das linhas, ambientes de uso, pessoas).
- ⬜ Vídeos: abertura, Neo UP, Essentials, Professional, Premium, App, WaaS, Experiência com a água, Filtragem,
  Corporate Media, por família, instalação. Versões 16:9 e 9:16, com poster e legendas.
- Na primeira fase, usar as fotos oficiais existentes enquanto a produção não fica pronta.

## 8. Técnico (seções 17 e 18)

- ⬜ Textos, CTAs, mídia e ordem editáveis (CMS) com uma única fonte de catálogo e preços para site, app e configurador.
- ⬜ Regionalização (URL por país/idioma), SEO (metadata, sitemap, dados estruturados) e medição de eventos com consentimento.
- ⬜ Performance (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1), acessibilidade (teclado, foco, legendas) e testes no celular.
- ⬜ Remover do site público as ferramentas de trabalho (`/demo`, `/tesla`, `/figma`, medidor) ou deixá-las restritas.

## 9. Validações antes de publicar (seção 18)

Nome Neo Professional · ordem final dos banners · fichas técnicas por modelo · moeda e taxa de pedido · entrega e
contratos · preços e prazos do Corporate Media · Voice, IA, mapa e QR Code · responsáveis por conteúdo, catálogo,
segurança, design e aceite.

## Ordem sugerida

1. Ajustes de regra (item 1) — rápido, deixa o que existe de acordo com o documento.
2. ✅ Home na ordem do documento (14 telas), com espaços reservados para fotos e vídeos.
3. Configurador pela imagem BUY SETUP.
3b. Páginas de família (11), quando chegar a imagem de referência.
4. Páginas WaaS, App, Tecnologia, Parceiros e Loja, conforme você mandar as imagens.
5. Fotos e vídeos substituindo os espaços reservados.
6. CMS, regionalização, SEO, métricas, testes e publicação por país.
