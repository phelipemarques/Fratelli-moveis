# QA — Barbearia Bonellos

Data: 05/12/2026 · Build de produção (`next build` + `next start`) · Chromium (Playwright) em ambiente headless.

## Resultado

| Verificação | Resultado |
|---|---|
| `npm run typecheck` (tsc --noEmit) | ✓ sem erros |
| `npm run build` | ✓ concluído; todas as rotas estáticas (`/`, `/_not-found`, `/icon.svg`, `/opengraph-image`, `/robots.txt`, `/sitemap.xml`) |
| `npm run test:e2e` (`tests/e2e.mjs`) | ✓ **44/44 verificações** |
| Mesmos testes sobre o HTML avulso (`file://…/standalone/barbearia-bonellos.html`) | ✓ **44/44 verificações** |

## O que o teste automatizado cobre (`tests/e2e.mjs`)

**Desktop 1440×900**
- 1 único `h1`; `<title>` com o nome; JSON-LD `BarberShop` presente.
- Toda âncora interna (`href="#…"`) tem seção de destino.
- Clique na navbar rola até a seção (Lenis) e o indicador marca `aria-current`.
- Adicionar 2 serviços pela faixa → botão muda para "Remover… / aria-pressed=true", comanda lista 2 itens, contador da navbar = 2, anúncio `aria-live` ("2 serviços na comanda").
- Remover pela comanda atualiza a lista.
- Enviar sem nome → não abre WhatsApp e mostra "Informe seu nome".
- Fluxo completo → abre `https://wa.me/5545988091053?text=…` com nome, serviço, "Sem preferência", "sexta-feira · Tarde" e observação; serviço removido não aparece; confirmação honesta exibida ("Abrimos o WhatsApp com o seu pedido") — sem prometer horário reservado.
- Galeria: lightbox abre, seta → "imagem 2 de 8", ESC fecha, foco volta para a miniatura.
- Mapa do Google só carrega após clique.
- Todos os links externos com `rel="noopener"` e destinos esperados (maps.app.goo.gl, wa.me, instagram.com, google.com).
- Linha do tempo fixada (pin) no desktop.
- Primeiro Tab = "Pular para o conteúdo".
- Console sem erros.

**Overflow horizontal** em 1920, 1280, 1024, 768, 390 e 320 px de largura → 0 px de excesso.

**Mobile (iPhone 13, toque)**
- Menu abre, fecha com ESC, link navega e fecha o menu.
- Barra "Sua comanda" aparece após adicionar; painel inferior abre com o serviço; botões, opções e campos do painel ≥ 36px de altura; painel fecha.
- Console sem erros.

**`prefers-reduced-motion: reduce`**
- Hero visível de imediato, sem tela de intro, sem pin na linha do tempo, console sem erros.

## Inspeção visual (capturas em `screenshots/`)

1440×900, 390×844 e 320×568 — hero, agendamento e galeria. Além disso, tours completos de rolagem em 1440×900 e 390×844 durante o desenvolvimento.

## Problemas encontrados e corrigidos

| Problema | Correção |
|---|---|
| Menu mobile: toque no link era interceptado pela cadeira do hero | Menu passou a ser renderizado via portal no `body` (o `transform`/`backdrop-filter` do header confinava o `position: fixed`); `clearProps` no tween de entrada do header |
| Atalho "Pular para o conteúdo" inalcançável durante a intro | Movido para fora do header (que fica oculto durante a intro) |
| Botão "Agendar horário" vazava na navbar mobile | Conflito de classes `hidden`/`inline-flex` resolvido com wrapper |
| `scaleX` do GSAP brigava com a propriedade `scale` do Tailwind 4 | Animação de linha removida desses elementos |
| Máscara de texto cortava "IDENTIDADE" e acentos (TÉCNICA) | `.line-mask` com `overflow-y: clip` + respiro vertical |
| Comanda estreita, botão truncado | Grade 4/4/4 e coluna lateral com sticky adaptado à altura |
| Galeria com buracos na grade | Posições explícitas por item no desktop |
| Texto secundário da comanda com contraste 3,5:1 | Opacidade ajustada → ~6,9:1 |
| Gradiente inferior escondia a base da cadeira | Gradiente reduzido |

## Rodada 2 — 8 retratos recebidos (05/12/2026)

- Fotos copiadas para `public/images/trabalhos/` (WebP 1504×2024, 170–270 KB) e ligadas em `data/bonellos.ts`: serviços Corte, Barba e Consultoria; seção Experiência; linha do tempo 03 e 04; galeria (8 retratos).
- Galeria refeita para retratos 3:4: 4 colunas no desktop e 2 no mobile, colunas alternadas deslocadas. Título "Cortes e barbas." (as fotos do espaço ficam em `galleryPending` até chegarem).
- HTML avulso: fotos embutidas reduzidas a 800px (WebP q72) — arquivo final ~1,7 MB.
- Inspeção visual em 1440×900 e 390×844: serviços (hover), Experiência, linha do tempo (etapas 03 e 04), galeria. Console sem erros.
- **Problema encontrado**: o título "PERSONALIZAÇÃO" invadia a foto na linha do tempo fixada (1440px). **Correção**: coluna de texto 3→4 colunas e título `clamp(2.2rem,3.4vw,3.6rem)`.
- Testes automatizados após as fotos: 44/44 no servidor de produção e 44/44 no HTML avulso.

## Limitações conhecidas / não verificado

- **Origem das fotos**: não é possível verificar pela imagem se os retratos são clientes reais fotografados na Bonellos nem se há autorização de uso de imagem — pendência 🔴 em `PENDENCIAS.md`.
- **Fotos do espaço** (recepção, salão, fachada, mãos do barbeiro, prótese): continuam como "Foto pendente".
- **Navegadores**: testado apenas em Chromium. Safari/iOS real e Firefox não foram testados.
- **Lighthouse/Core Web Vitals**: não medidos (sem fotos reais o número não seria representativo).
- **Leitor de tela real** (NVDA/VoiceOver): não testado; verificados papéis, rótulos, `aria-live` e foco via automação.
- **WhatsApp**: verificado o link gerado e o texto; a abertura no app e a chegada da mensagem não foram testadas.
- **320×568**: a base da cadeira fica atrás do título "Especialista em imagem masculina" — legível, mas mais apertado que em 390×844.
- **Modo "lite"** (aparelhos modestos / economia de dados): lógica implementada em `lib/motion-env.ts`, não exercitada por teste automatizado.
