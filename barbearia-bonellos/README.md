# Barbearia Bonellos — site

Site institucional com agendamento por comanda para a **Barbearia Bonellos** (Cascavel-PR) — "Especialista em imagem masculina".

> Status: **prévia pronta**. Antes de publicar, resolva os itens 🔴 de [`PENDENCIAS.md`](./PENDENCIAS.md) (principalmente as fotografias reais).

## Stack

- **Next.js 16** (App Router, páginas estáticas) · **React 19** · **TypeScript**
- **Tailwind CSS 4** (tokens em `app/globals.css`)
- **GSAP 3 + ScrollTrigger + @gsap/react** — animações; **Lenis** — scroll suave só no desktop com mouse (no toque a rolagem é nativa), sincronizado ao `gsap.ticker`
- **lucide-react** — ícones de interface
- Fontes auto-hospedadas (SIL OFL): Big Shoulders Display + Schibsted Grotesk

## Como rodar

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # build de produção
npm start            # serve o build
npm run typecheck
npm run test:e2e     # testes em navegador + auditoria axe (precisa do servidor rodando e do pacote playwright)
npm run build:html   # depois do build: gera a prévia estática em standalone/
npm run export       # site estático para publicação em out/ + standalone/barbearia-bonellos-publicacao.zip
```

Testes complementares (com o servidor rodando; `BASE_URL` aponta para ele):

```bash
npm run test:audit     # links, âncoras, imagens quebradas ou superdimensionadas, IDs, títulos, console, domínios externos
npm run test:inp       # tempo de resposta de 13 toques no celular emulado, CPU 4× mais lenta (meta ≤ 200 ms)
npm run test:contrast  # contraste dos textos sobre foto/gradiente, medido nos pixels do fundo renderizado
```

### Prévia estática (sem servidor)

`npm run build:html` (depois de `npm run build`) gera a pasta `standalone/barbearia-bonellos/` e o pacote `standalone/barbearia-bonellos-previa.zip`:

```
index.html · trabalhe-conosco.html · LEIA-ME.txt
assets/   home.css · careers.css · app.js · icon.svg · fonts/
images/   gallery/<foto>-480|800|1200.webp · social/og-bonellos.jpg
```

Abra `index.html` com dois cliques; os links entre as páginas funcionam se a pasta for mantida inteira. As fotos são **arquivos** (nada em base64 dentro do JavaScript), com `srcset`/`sizes`, `width`/`height`, `loading="lazy"` e `decoding="async"`. O script falha se encontrar link local quebrado, imagem embutida ou `localhost`. Serve para enviar a prévia; para publicar, use o build do Next. Os testes também rodam nela: `BASE_URL=file://$PWD/standalone/barbearia-bonellos/index.html npm run test:e2e`.

**Arquivo único (para mandar por mensagem):** o mesmo comando gera `standalone/barbearia-bonellos.html` e `standalone/barbearia-bonellos-trabalhe-conosco.html`. Cada um abre sozinho, sem a pasta: CSS, JavaScript, fontes e fotos (WebP 800 px) vão embutidos no HTML. São maiores e sem `srcset`; a pasta continua sendo a prévia de referência.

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
| Domínio (SEO/Open Graph/sitemap) | variável de ambiente `NEXT_PUBLIC_SITE_URL` (modelo em `.env.example`), lida em `lib/seo.ts` (`SITE_URL`). Na Vercel, se ficar vazia, o build de produção usa a URL de produção informada por ela; o build avisa no terminal quando não há domínio. Vazia, inválida ou `localhost` em produção → o site omite canonical, `og:url`, `og:image`, `twitter:image`, URLs do sitemap e `url`/`image` do Schema, em vez de publicar endereço errado |
| Imagem de compartilhamento | `public/images/social/og-bonellos.jpg` (1200×630, logo + cadeira do hero; trocar por foto autorizada quando houver) |
| Fotos | `public/images/gallery/` (inspirações ilustrativas, reaproveitadas em serviços e linha do tempo) · `public/images/social/` |
| Diferenciais ("Ambiente exclusivo") | `differentials` em `data/bonellos.ts` — só aparecem os itens com `confirmed: true`, cada um com a fonte |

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
tests/e2e.mjs        testes em navegador real (Playwright + axe-core)
scripts/build-html.mjs  gerador dos HTML avulsos
```

## Como o agendamento funciona

1. O cliente adiciona serviços (na faixa de Serviços ou no catálogo) → a comanda atualiza (desktop: lateral fixa; mobile: barra inferior + painel). Cada serviço entra uma vez; "Esvaziar comanda" remove todos.
2. Preenche nome, profissional de preferência (texto livre enquanto a equipe não estiver cadastrada; com `team` preenchido, vira escolha), data desejada (calendário, a partir de hoje, com o dia da semana), período e observações.
3. Validação: comanda vazia, nome com menos de 2 letras e data passada não enviam; a mensagem de erro fica ligada ao campo e o foco vai até ele.
4. "Ver a mensagem que será enviada" mostra o texto exato antes do envio.
5. **Enviar pelo WhatsApp** abre `wa.me` com a mensagem organizada. Depois do clique, a comanda confirma e oferece "Abrir de novo" (caso o navegador bloqueie a janela). O texto deixa claro que é um **pedido**: o horário só vale depois que a equipe confirmar na conversa. O site **não** simula agenda nem disponibilidade.
6. Se `business.booking.onlineUrl` for preenchido, aparece também o botão **Agendar on-line**.
7. Armazenamento: os serviços ficam em `localStorage` (`bonellos:comanda`, formato `{ v: 2, ids }`; o formato antigo é convertido). O formulário fica em `sessionStorage` (`bonellos:pedido`): sobrevive a recarregar, some ao fechar a aba. Dados corrompidos, ids que saíram do catálogo e datas passadas são descartados.

## Movimento e acessibilidade

- `prefers-reduced-motion`: sem intro, sem scroll suave, sem pin; todo conteúdo visível de imediato.
- Aparelhos modestos / economia de dados: scroll nativo e scrubs simplificados (`lib/motion-env.ts`).
- Todos os ScrollTriggers vivem dentro de `useGSAP` (limpeza automática ao desmontar).
- As animações das seções abaixo da dobra são criadas depois da carga, quando a seção chega a uma tela de distância e o navegador fica ocioso (`hooks/useIdleReady.ts`). A linha do tempo fixada (desktop) monta logo após a carga, porque muda a altura da página.
- Cada seção fica num `<Suspense>` próprio em `app/page.tsx`: o React hidrata a página em partes, sem uma tarefa longa única. O pré-render do Next envia essas seções no fim do `<body>`, escondidas, para um script reposicionar; `scripts/inline-suspense.mjs` as coloca no lugar já na geração (pacote e arquivo único). Resultado: a página inteira aparece sem JavaScript e na ordem certa para leitores e robôs.
- Abaixo de 1024 px o hero não espera o JavaScript: textos visíveis na primeira pintura (LCP) e entrada da palavra, cadeira e luz em CSS (`globals.css`). A intro do símbolo é só do desktop.
- Navegação por teclado, foco visível, "Pular para o conteúdo", diálogos com focus trap e ESC, faixa animada com botão de pausa.

## Publicação

Nenhum deploy foi feito. Antes de publicar: definir o domínio real e resolver os itens 🔴 de `PENDENCIAS.md`.

Dois caminhos, com o mesmo código:

1. **Hospedagem com Node.js ou Vercel:** `next build` + `next start` (ou deploy direto na Vercel). As fotos passam pelo otimizador do Next (AVIF/WebP sob medida) e os cabeçalhos de segurança vêm do `next.config.ts`.
2. **Hospedagem comum, só arquivos (cPanel, Hostinger, Netlify, Cloudflare Pages, GitHub Pages):**
   ```bash
   NEXT_PUBLIC_SITE_URL=https://www.seudominio.com.br npm run export
   ```
   Gera `out/` e `standalone/barbearia-bonellos-publicacao.zip`. Basta enviar o conteúdo da pasta (com os arquivos ocultos) para a pasta pública da hospedagem. O script:
   - lê as dimensões reais de cada foto (`scripts/image-dims.mjs` → `data/image-dims.json`) e gera cada uma em AVIF e em WebP (reserva para navegadores sem AVIF), só em larguras até a do original (`out/assets/images/`);
   - cada foto sai num `<picture>` com `<source>` AVIF, `<source>` WebP e `<img>` com `src`, `srcset`, `sizes`, `alt`, `width`/`height` reais, `loading` e `decoding="async"` (`components/ui/ExportPicture.tsx`);
   - adiciona `.nojekyll` (o GitHub Pages ignoraria a pasta `_next/` sem ele);
   - escreve os cabeçalhos de segurança e de cache em `out/.htaccess` (Apache) e `out/_headers` (Netlify/Cloudflare);
   - confere que toda imagem, script e CSS citados nos HTML existem, sem `localhost` e sem `http://`;
   - inclui `PUBLICAR.txt` com as instruções.

   O site deve ficar na raiz do domínio (os endereços dos arquivos começam em `/`). As páginas usam barra final (`/trabalhe-conosco/`), que funciona em qualquer servidor. Para conferir localmente como numa hospedagem (com compressão gzip): `node scripts/serve-static.mjs` → http://localhost:3400. Para medir peso transferido e carga em rede lenta: `BASE_URL=http://localhost:3400/ node tests/weight.mjs`. Para validar cada arquivo de imagem (HTTP 200, tipo, assinatura do formato, largura, proporção, carga no navegador e reserva WebP): `BASE_URL=http://localhost:3400/ node tests/images.mjs`.

Sem `NEXT_PUBLIC_SITE_URL` o pacote funciona, mas sai sem canonical, `og:image` absoluta e sitemap com URLs (nenhum domínio é inventado).
