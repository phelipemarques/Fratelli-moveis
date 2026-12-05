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
npm run build:html   # depois do build: gera standalone/barbearia-bonellos.html
```

### HTML avulso

`npm run build:html` (depois de `npm run build`) gera **um único arquivo** `standalone/barbearia-bonellos.html` com CSS, JavaScript, fontes e ícone embutidos. Ele abre direto no navegador (duplo clique), sem servidor — serve para enviar a prévia por e-mail/WhatsApp. Para publicar, use o build do Next (melhor SEO e cache). Os mesmos testes rodam sobre ele: `BASE_URL=file://$PWD/standalone/barbearia-bonellos.html npm run test:e2e`.

## Onde editar

| Quero mudar… | Arquivo |
|---|---|
| Telefone, endereço, horários, Instagram, link de agendamento on-line, avaliação do Google | `data/bonellos.ts` → `business` |
| Serviços, preços, durações | `data/bonellos.ts` → `services` |
| Equipe | `data/bonellos.ts` → `team` |
| Fotografias | salvar em `public/images/...` e preencher `src` no item correspondente de `data/bonellos.ts` |
| Recorte da cadeira do hero | `heroMedia.chairCutout` |
| Cores e fontes | `app/globals.css` (`@theme`) e `app/layout.tsx` |
| Curvas e durações das animações | `animations/tokens.ts` · receitas reutilizáveis em `animations/presets.ts` |
| Domínio (SEO/Open Graph/sitemap) | variável de ambiente `NEXT_PUBLIC_SITE_URL` |

Regras da configuração: campo `null` = informação não confirmada. O site esconde ou trata cada caso (ex.: preço `null` → "Valor sob consulta"; `booking.onlineUrl` `null` → finalização pelo WhatsApp; `team` vazio → "Sem preferência").

## Estrutura

```
app/                 layout (SEO, fontes, JSON-LD), página, OG image, robots, sitemap, ícone, 404
components/
  sections/          Navbar, Hero, Marquee, Services, Booking, Experience, Differential,
                     Timeline, Team, Gallery (+ lightbox), Reviews, Location, FinalCTA, Footer
  booking/           BookingContext (estado da comanda), Comanda, AddButton
  brand/             Logo (recriação provisória), BarberChair (ilustração), ícones
  ui/                Button, MediaSlot (foto real ou espaço "Foto pendente")
  SmoothScroll.tsx   Lenis + ScrollTrigger + âncoras + trava de scroll
animations/          registro do GSAP, tokens de movimento e presets
hooks/  lib/         perfil de movimento, focus trap, mensagem do WhatsApp, formatação
data/bonellos.ts     ← todos os dados da barbearia
docs/IDENTIDADE.md   guia de identidade visual extraído das referências
tests/e2e.mjs        testes em navegador real
```

## Como o agendamento funciona

1. O cliente adiciona serviços (na faixa de Serviços ou no catálogo) → a comanda atualiza (desktop: lateral fixa; mobile: barra inferior + painel).
2. Preenche nome, profissional (ou "Sem preferência"), período, dia e observações.
3. **Enviar pelo WhatsApp** abre `wa.me` com a mensagem pré-preenchida. O horário é confirmado pela barbearia na conversa — o site **não** simula agenda nem disponibilidade.
4. Se `business.booking.onlineUrl` for preenchido, aparece também o botão **Agendar on-line**.

## Movimento e acessibilidade

- `prefers-reduced-motion`: sem intro, sem scroll suave, sem pin; todo conteúdo visível de imediato.
- Aparelhos modestos / economia de dados: scroll nativo e scrubs simplificados (`lib/motion-env.ts`).
- Todos os ScrollTriggers vivem dentro de `useGSAP` (limpeza automática ao desmontar).
- Navegação por teclado, foco visível, "Pular para o conteúdo", diálogos com focus trap e ESC, faixa animada com botão de pausa.

## Publicação

Nenhum deploy foi feito. O build é 100% estático (`next build`) e roda em Vercel, Netlify ou qualquer host Node. Defina `NEXT_PUBLIC_SITE_URL` no ambiente de produção.
