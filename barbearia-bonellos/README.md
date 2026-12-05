# Barbearia Bonellos — site

Site institucional com agendamento por comanda para a **Barbearia Bonellos** (Cascavel-PR) — "Especialista em imagem masculina".

> Status: **prévia pronta**. Antes de publicar, resolva os itens 🔴 de [`PENDENCIAS.md`](./PENDENCIAS.md) (principalmente as fotografias reais).

## Stack

- **Next.js 16** (App Router, páginas estáticas) · **React 19** · **TypeScript**
- **Tailwind CSS 4** (tokens em `app/globals.css`)
- **GSAP 3 + ScrollTrigger + @gsap/react** — animações; **Lenis** — scroll suave, sincronizado ao `gsap.ticker`
- **lucide-react** — ícones de interface
- Fontes auto-hospedadas (SIL OFL): Big Shoulders Display + Schibsted Grotesk

## Como rodar

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # build de produção
npm start            # serve o build
npm run typecheck
npm run test:e2e     # testes em navegador (precisa do servidor rodando e do pacote playwright)
npm run build:html   # depois do build: gera os HTML avulsos em standalone/
```

### HTML avulso

`npm run build:html` (depois de `npm run build`) gera dois arquivos únicos em `standalone/`, com CSS, JavaScript, fontes, ícone e fotos embutidos:

- `barbearia-bonellos.html`: a home completa (~1,2 MB; cada foto aparece uma vez só, num mapa de imagens, reduzida a 720 px).
- `barbearia-bonellos-trabalhe-conosco.html`: a página de vagas (~190 KB, sem JavaScript).

Eles abrem direto no navegador (duplo clique), sem servidor, e os links entre os dois funcionam. Servem para mandar a prévia por e-mail ou WhatsApp. Para publicar, use o build do Next (melhor SEO e cache). Os mesmos testes rodam sobre eles: `BASE_URL=file://$PWD/standalone/barbearia-bonellos.html npm run test:e2e`.

## Onde editar

| Quero mudar… | Arquivo |
|---|---|
| Telefone, endereço, horários, Instagram, link de agendamento on-line, avaliação do Google | `data/bonellos.ts` → `business` |
| Serviços, preços, durações | `data/bonellos.ts` → `services` |
| Equipe | `data/bonellos.ts` → `team` |
| Fotografias | salvar em `public/images/...` e preencher `src` no item correspondente de `data/bonellos.ts`. Imagem ilustrativa (IA, banco) leva `illustrative: true`: ganha o selo "Imagem ilustrativa". Foto real e autorizada: sem esse campo |
| Fotos do espaço ainda não recebidas | `galleryPending` (descrição pronta; ao chegar, preencha `src` e mova para `gallery`) |
| Horários para o Google (Schema.org) | `business.hoursSpec`: só entram dias com abertura **e** fechamento |
| Vagas (`/trabalhe-conosco`) | `recruitment`: `active` liga/desliga a página e o link do rodapé; `offeringConfirmed` libera a coluna de benefícios |
| Avaliação do Google | `business.google` (`rating`, `count`, `checkedAt`): a nota some sozinha 120 dias após `checkedAt` (`lib/rating.ts`) |
| Agendamento on-line (AppBarber etc.) | `business.booking.onlineUrl` e `onlineProvider`; lógica dos canais em `lib/booking/channels.ts` |
| Recorte da cadeira do hero | `heroMedia.chairCutout` |
| Cores e fontes | `app/globals.css` (`@theme`) e `app/layout.tsx` |
| Curvas e durações das animações | `animations/tokens.ts` · receitas reutilizáveis em `animations/presets.ts` |
| Domínio (SEO/Open Graph/sitemap) | variável de ambiente `NEXT_PUBLIC_SITE_URL`, lida em `lib/seo.ts` (`SITE_URL`). Vazia, inválida ou `localhost` em produção → o site omite canonical, `og:url`, `og:image`, `twitter:image`, URLs do sitemap e `url`/`image` do Schema, em vez de publicar endereço errado |
| Imagem de compartilhamento | `public/og-bonellos.jpg` (1200×630) |

Regras da configuração: campo `null` = informação não confirmada. O site esconde ou trata cada caso (ex.: preço `null` → "Valor sob consulta"; `booking.onlineUrl` `null` → finalização pelo WhatsApp; `team` vazio → "Sem preferência").

## Estrutura

```
app/                 layout (SEO, fontes, JSON-LD), home, trabalhe-conosco/, robots, sitemap, ícones, 404
components/
  sections/          Navbar, Hero, Marquee, Services, Booking, Experience, Differential,
                     Timeline, Team, Gallery (+ lightbox), Reviews, Location, FinalCTA, Footer
  booking/           BookingContext (estado da comanda), Comanda, AddButton
  recruitment/       conteúdo da página Trabalhe conosco
  brand/             Logo (recriação provisória), BarberChair (ilustração), ícones
  ui/                Button, MediaSlot (foto ou bloco decorativo), Stars
  SmoothScroll.tsx   Lenis + ScrollTrigger + âncoras + trava de scroll
animations/          registro do GSAP, tokens de movimento e presets
hooks/  lib/         perfil de movimento, focus trap, mensagem do WhatsApp, formatação,
                     seo.ts (SITE_URL, metadados, Schema), rating.ts, routes.ts, booking/channels.ts
data/bonellos.ts     ← todos os dados da barbearia
docs/IDENTIDADE.md   guia de identidade visual extraído das referências
tests/e2e.mjs        testes em navegador real (88 verificações)
scripts/build-html.mjs  gerador dos HTML avulsos
```

## Como o agendamento funciona

1. O cliente adiciona serviços (na faixa de Serviços ou no catálogo) → a comanda atualiza (desktop: lateral fixa; mobile: barra inferior + painel).
2. Preenche nome, profissional (ou "Sem preferência"), período, dia e observações.
3. A comanda não envia vazia nem sem nome, e o mesmo serviço nunca entra duas vezes.
4. **Enviar pelo WhatsApp** abre `wa.me` com a mensagem pré-preenchida. O horário é confirmado pela barbearia na conversa — o site **não** simula agenda nem disponibilidade.
5. Se `business.booking.onlineUrl` for preenchido, aparece também o botão **Agendar on-line**.

## Movimento e acessibilidade

- `prefers-reduced-motion`: sem intro, sem scroll suave, sem pin; todo conteúdo visível de imediato.
- Aparelhos modestos / economia de dados: scroll nativo e scrubs simplificados (`lib/motion-env.ts`).
- Todos os ScrollTriggers vivem dentro de `useGSAP` (limpeza automática ao desmontar).
- Navegação por teclado, foco visível, "Pular para o conteúdo", diálogos com focus trap e ESC, faixa animada com botão de pausa.

## Publicação

Nenhum deploy foi feito. O build é 100% estático (`next build`) e roda em Vercel, Netlify ou qualquer host Node. Antes de publicar: definir `NEXT_PUBLIC_SITE_URL` com o domínio real e resolver os itens 🔴 de `PENDENCIAS.md`.
