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

## Rodada V2 — Reconstrutor (05/12/2026)

Build de produção (`next build` + `next start`, porta 3200) e HTML avulso via `file://`. Chromium headless (Playwright).

### Resultado

| Verificação | Resultado |
|---|---|
| `tsc --noEmit` | ✓ sem erros |
| `npm run build` | ✓ sem avisos; rotas estáticas `/`, `/_not-found`, `/apple-icon.png`, `/icon.svg`, `/robots.txt`, `/sitemap.xml`, `/trabalhe-conosco` |
| `tests/e2e.mjs` no servidor de produção | ✓ **88/88** na versão final (antes, 80/80 em 3 execuções, sem a verificação de texto cortado) |
| `tests/e2e.mjs` no HTML avulso | ✓ **88/88** na versão final. Numa execução anterior, "Atalho da etapa 03 marca a etapa atual" falhou uma vez por espera fixa curta (1,8 s) para a rolagem suave. O teste passou a esperar o estado (`waitForFunction`, até 5 s) |
| Build de teste com `NEXT_PUBLIC_SITE_URL=https://www.exemplo.invalid` (descartada, não publicada) | ✓ canonical, `og:url`, `og:image` (1200×630, tipo e alt), `twitter:image`, sitemap com `/` e `/trabalhe-conosco`, robots com `Sitemap:` e Schema com `url`/`image`, todos absolutos. Build final refeita sem domínio: 0 ocorrências do domínio de teste |
| `localhost` em `/`, `/trabalhe-conosco`, `/robots.txt`, `/sitemap.xml` e nos 2 HTML avulsos | ✓ 0 ocorrências |

### Lighthouse 13.7 (servidor local de produção, sem CDN, sem compressão de borda)

| Página / perfil | Desempenho | Acessibilidade | Boas práticas | SEO | Navegação por agentes |
|---|---|---|---|---|---|
| `/` celular (Moto G emulado, CPU 4×, rede 4G lenta) | **73** | 100 | 100 | 100 | 100 |
| `/` desktop | **97** | 100 | 100 | 100 | 100 |
| `/trabalhe-conosco` celular | 97 | 100 | 100 | 100 | 100 |
| `/trabalhe-conosco` desktop | 100 | 100 | 100 | 100 | 100 |

Métricas de `/`: celular FCP 0,9 s · LCP 3,4 s · TBT 770 ms · CLS 0 — desktop FCP 0,2 s · LCP 0,8 s · TBT 140 ms · CLS 0.
Uma execução anterior, antes da correção do logo, deu 67 de desempenho no celular (LCP 3,5 s, TBT 1.110 ms): a nota de desempenho varia entre execuções.

**Por que 73 no celular:** a maior tarefa (≈ 790 ms com CPU 4× mais lenta) é a hidratação do React somada à criação de todos os ScrollTriggers da página num único commit. O LCP é o texto "imagem masculina", revelado depois da intro do símbolo (só na primeira visita da sessão). Não é peso de rede: o JS inicial real é ≈ 220 KB gzip. Próximos passos possíveis, não feitos nesta rodada para não mexer na experiência aprovada: encurtar ou pular a intro no celular; adiar a criação dos ScrollTriggers das seções abaixo da dobra para depois do primeiro `requestIdleCallback`.

**Corrigido a partir do Lighthouse:** os 3 SVGs do logo tinham `role="img"` com `aria-label` vazio (falha `svg-img-alt`). Agora, sem título, eles ficam `aria-hidden`. Acessibilidade passou de 99 para 100.

### O que o teste automatizado cobre (88 verificações)

- **Desktop 1440×900:**
  - Um único H1, título e JSON-LD `BarberShop`.
  - Sem `localhost` no HTML e sem "Foto pendente" visível.
  - Aviso de imagens ilustrativas e 7 itens na galeria.
  - Link "Trabalhe conosco" no rodapé; recrutamento fora da home.
  - Todas as âncoras têm destino. O CTA "Agendar horário" do hero rola até o agendamento.
  - Comanda vazia bloqueia o envio com mensagem.
  - Navbar rola até a seção e marca `aria-current`.
  - Adicionar 2 serviços; alternar o mesmo serviço não duplica.
  - Contador, anúncio `aria-live` e remoção funcionam; o nome é obrigatório.
  - Mensagem do WhatsApp completa no número oficial; a confirmação após o envio é honesta.
  - Lightbox: abre, setas, ESC, foco volta para a miniatura.
  - O mapa só carrega após o clique.
  - Links externos com `noopener` e hosts esperados.
  - Timeline fixada com 4 atalhos por etapa, e o atalho marca `aria-current="step"`.
  - Primeiro Tab = "Pular para o conteúdo"; console sem erros.
- **8 larguras (320×568, 360×740, 390×844, 430×932, 768×1024, 1024×768, 1440×900, 1920×1080):** a cadeira do hero não cobre nenhum texto ou botão, sem rolagem horizontal ao percorrer a página toda, nenhum texto cortado na lateral (títulos, parágrafos, links, botões, citações; fora a faixa animada), console sem erros.
- **Mobile 390×844 (toque):**
  - Menu abre, fecha com ESC e o link navega.
  - A barra da comanda aparece e a página reserva 80 px embaixo (`--comanda-bar`).
  - O painel abre com o serviço, com alvos de toque ≥ 36 px, e fecha.
  - Console sem erros.
- **Trabalhe conosco:**
  - H1 presente; sem a coluna de benefícios não validados.
  - WhatsApp oficial; sem `localhost`.
  - "Voltar ao site" leva à home; console sem erros.
- **Movimento reduzido:** hero visível de imediato, sem intro, sem pin, console sem erros.

### Inspeção visual

Capturas em `screenshots/v2/` nas 8 larguras (`{largura}-{n}.jpg`: 1 hero, 2 serviços, 3 agendamento, 4 galeria, 5 avaliações, 6 rodapé).

**Problema encontrado na inspeção:** em 320 px, o "4,9" gigante alargava a grade da seção Avaliações, e o total de avaliações, a data e a citação ficavam cortados à direita. O teste de overflow não pegava porque a seção tem `overflow-hidden`. **Correção:** `min-w-0` nas colunas, número e citação com mínimo menor, estrelas 20 px no celular. Foi criada a verificação "Nenhum texto cortado na lateral", que detectava o problema na build antiga e passa na nova.

### SEO conferido

- Sem `NEXT_PUBLIC_SITE_URL`: nenhuma URL absoluta é emitida (canonical, `og:url`, `og:image`, `twitter:image`, sitemap vazio, robots sem linha `Sitemap`, Schema sem `url`/`image`). Os títulos, as descrições, `og:title`, `og:description` e `twitter:card` continuam presentes.
- Schema `BarberShop` único na página, sem `openingHoursSpecification` (nenhum dia tem abertura e fechamento confirmados).

## Limitações conhecidas / não verificado

- **Fotos**: os 8 retratos recebidos são ilustrações por IA. No site aparecem como "Inspirações" com selo e aviso; o "antes e depois" foi retirado. Pendência 🔴 em `PENDENCIAS.md`.
- **Fotos do espaço** (recepção, salão, fachada, mãos do barbeiro, prótese): continuam faltando. Aparecem como bloco escuro decorativo, sem texto técnico.
- **Navegadores**: testado apenas em Chromium. Safari/iOS real e Firefox não foram testados.
- **Core Web Vitals de campo**: não medidos (site não publicado). Lighthouse é medição de laboratório em servidor local.
- **Leitor de tela real** (NVDA/VoiceOver): não testado; verificados papéis, rótulos, `aria-live` e foco via automação.
- **WhatsApp**: verificado o link gerado e o texto; a abertura no app e a chegada da mensagem não foram testadas.
- **Modo "lite"** (aparelhos modestos / economia de dados): lógica implementada em `lib/motion-env.ts`, não exercitada por teste automatizado.
