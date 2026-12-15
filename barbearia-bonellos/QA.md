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

Capturas da V2 (substituídas pelas de `screenshots/v3/`) nas 8 larguras (`{largura}-{n}.jpg`: 1 hero, 2 serviços, 3 agendamento, 4 galeria, 5 avaliações, 6 rodapé).

**Problema encontrado na inspeção:** em 320 px, o "4,9" gigante alargava a grade da seção Avaliações, e o total de avaliações, a data e a citação ficavam cortados à direita. O teste de overflow não pegava porque a seção tem `overflow-hidden`. **Correção:** `min-w-0` nas colunas, número e citação com mínimo menor, estrelas 20 px no celular. Foi criada a verificação "Nenhum texto cortado na lateral", que detectava o problema na build antiga e passa na nova.

### SEO conferido

- Sem `NEXT_PUBLIC_SITE_URL`: nenhuma URL absoluta é emitida (canonical, `og:url`, `og:image`, `twitter:image`, sitemap vazio, robots sem linha `Sitemap`, Schema sem `url`/`image`). Os títulos, as descrições, `og:title`, `og:description` e `twitter:card` continuam presentes.
- Schema `BarberShop` único na página, sem `openingHoursSpecification` (nenhum dia tem abertura e fechamento confirmados).

## Rodada V3 — Reconstrutor 3.0 (05/12/2026)

Mesma base visual da V2: nenhuma seção, cor, tipografia ou animação aprovada foi trocada. Backup da V2 na tag local `backup/bonellos-v2` (commit `d4b8a5f`).

**Metodologia.** Build de produção (`next build` + `next start -p 3200`) num contêiner Linux, Chromium headless (Playwright). A prévia estática é testada direto do disco (`file://…/standalone/barbearia-bonellos/index.html`), sem servidor. Lighthouse 13 pela linha de comando, no perfil padrão de celular (Moto G emulado, CPU 4× mais lenta, 4G lento simulado) e no `--preset=desktop`. Foram 3 execuções da home no celular, 2 no desktop e 1 de cada perfil em `/trabalhe-conosco`. O servidor é local, sem CDN e sem compressão de borda: são **dados de laboratório**, não dados de campo (CrUX).

### Resultado

| Verificação | Resultado |
|---|---|
| `tsc --noEmit` | ✓ sem erros |
| `npm run build` | ✓ sem erros. Um aviso proposital: `NEXT_PUBLIC_SITE_URL não definido` (domínio pendente) |
| `npm run build:html` (prévia em pasta) | ✓ index.html 142 KB, app.js 476 KB, 7 fotos × 3 larguras WebP (1,1 MB), 2 fontes, zip 1,4 MB. O script confere links locais, ausência de base64 e de `localhost` |
| `tests/e2e.mjs` no servidor de produção | ✓ **132/132** |
| `tests/e2e.mjs` na prévia `file://` | ✓ **132/132** |
| axe-core 4.14 (WCAG 2.0/2.1/2.2 A e AA + boas práticas) | ✓ **0 violações** em home desktop, home celular, menu celular, painel da comanda, lightbox e Trabalhe conosco. "A revisar": `color-contrast` em textos sobre foto ou gradiente, que o axe não calcula sozinho; os pares da paleta passam AA (texto ≥ 4,5:1) |

### Lighthouse 13 (laboratório, servidor local)

| Página / perfil | Execução | Desempenho | Acessib. | Boas práticas | SEO | Agentes | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` celular | 1 | **84** | 100 | 100 | 100 | 100 | 0,9 s | 3,1 s | 390 ms | 0 |
| `/` celular | 2 | **81** | 100 | 100 | 100 | 100 | 0,9 s | 3,2 s | 480 ms | 0 |
| `/` celular | 3 | **83** | 100 | 100 | 100 | 100 | 0,9 s | 3,1 s | 440 ms | 0 |
| `/` desktop | 1 | **100** | 100 | 100 | 100 | 100 | 0,3 s | 0,7 s | 20 ms | 0 |
| `/` desktop | 2 | **100** | 100 | 100 | 100 | 100 | 0,3 s | 0,7 s | 20 ms | 0 |
| `/trabalhe-conosco` celular | 1 | 95 | 100 | 100 | 100 | 100 | 0,8 s | 0,8 s | 250 ms | 0 |
| `/trabalhe-conosco` desktop | 1 | 100 | 100 | 100 | 100 | 100 | 0,2 s | 0,2 s | 10 ms | 0 |

Comparação com a V2 (mesmo método): home no celular 73 → 81–84; home no desktop 97 → 100; TBT no celular 770 ms → 390–480 ms; LCP no celular 3,4 s → 3,1–3,2 s.

**Core Web Vitals (laboratório):**
- **CLS 0** em todas as execuções. Meta de 0,1 atingida.
- **TBT** (indicador de laboratório para o INP): no celular caiu de 770 ms (V2) para 390–480 ms. No desktop fica em 20 ms. O INP real só se mede em campo, com o site publicado.
- **LCP no celular: 3,1–3,2 s. A meta de 2,5 s não foi atingida.** O elemento LCP é o texto do hero, que aparece depois da intro animada do símbolo e só é revelado quando o JavaScript executa. Encurtar a intro foi testado nesta rodada e não mudou o LCP de laboratório (3,2 s antes e depois), por isso a alteração foi desfeita: a intro aprovada continua igual. Para chegar a 2,5 s seria preciso mostrar o texto do hero sem esperar o JS, o que muda a abertura cinematográfica. Fica como decisão da Bonellos (ver PENDENCIAS). No desktop o LCP é 0,7 s.

**O que mudou o desempenho:** as animações das seções abaixo da dobra eram montadas todas juntas logo após a carga, numa tarefa longa de ~790 ms (CPU 4×). Agora `hooks/useIdleReady.ts` libera uma seção por vez, cada uma num momento ocioso do navegador. Nenhuma animação mudou; o bloqueio total caiu pela metade. Desempenho no celular: 73 (V2) → 81–84.

### O que o teste automatizado cobre (132 verificações)

Novas na V3, além das 88 da V2:
- **SEO no `<head>`:** description, robots, `og:title`, `twitter:card` e favicon. Um único JSON-LD. canonical e `og:image` absolutos ou ausentes, nunca relativos ou inventados.
- **Menu desktop:** os 5 links rolam até a seção certa.
- **Comanda:**
  - O nome acessível do botão começa pelo texto visível (WCAG 2.5.3).
  - Erro do nome com `aria-invalid` e `aria-describedby`, e foco no campo.
  - "Sem preferência" marcada por padrão.
  - Preferência de horário por clique e por setas do teclado.
- **Mensagem do WhatsApp:**
  - Nome com caracteres especiais (`João D'Ávila & Cia #1`) e observação com `?`, `%` e `+`.
  - Linhas exatas: nome, serviços, profissional, dia desejado, preferência de horário e observações.
  - Codificação da URL conferida.
  - Nenhuma frase de "horário reservado".
  - Nenhuma mensagem real é enviada: o teste intercepta a abertura da janela e só lê a URL.
- **Lightbox:**
  - Foco inicial dentro e Tab preso.
  - Rolagem da página bloqueada e liberada ao fechar.
  - alt "Ilustração: …" e selo "Imagem ilustrativa" visível.
  - Miniaturas com alt vazio (o botão já tem nome) e botões anterior/próxima.
  - Em 320×568, inteira dentro da tela.
- **Painel da comanda (celular):**
  - Foco inicial e Tab preso.
  - Inteiro dentro da tela, fundo escurecido e rolagem bloqueada.
  - ESC devolve o foco à barra.
  - A barra não cobre o fim do rodapé.
- **8 larguras:** nenhuma imagem deformada (proporção natural × renderizada).
- **Navegação:** o link "Trabalhe conosco" do rodapé abre a página (sem link quebrado). O bloco "Leve sua referência" da galeria leva ao agendamento.
- **Só teclado:** Enter adiciona serviço, Enter abre a galeria, Enter no formulário envia a comanda.
- **axe** dentro do teste: home, lightbox aberta, painel da comanda no celular e Trabalhe conosco.

### Inspeção visual

Capturas em `screenshots/v3/`, feitas depois da hidratação e de percorrer a página: `{largura}-{seção}.jpg` nas 8 larguras (01 hero … 10 rodapé), mais lightbox (1440, 390, 320), barra e painel da comanda e menu (390, 320). As 98 imagens foram revisadas seção por seção em folhas de contato.

- Sem rolagem horizontal, texto cortado, imagem deformada, botão sobreposto ou modal fora da tela.
- A sobreposição título × foto na Experiência e cadeira × "BONELLOS" no hero é a composição editorial aprovada. Nenhum texto fica ilegível.
- Na captura `768-04-experiencia` a barra "Sua comanda" aparece porque a captura para exatamente na borda entre Agendamento e Experiência: o navegador ainda conta a seção de agendamento como visível. Conferido: 2 px abaixo, a barra some. Não é defeito de uso.

### Problemas encontrados e corrigidos na V3

| Problema | Como apareceu | Correção |
|---|---|---|
| Lista "Endereço/Horário" com `dt`/`dd` fora da estrutura válida | axe (`dlitem`, `definition-list`) | Cada par num `div` em grade; rótulo "Endereço" só para leitor de tela |
| Nome acessível do botão "Adicionar" não começava pelo texto visível | axe (`label-content-name-mismatch`) | `aria-label` começa pelo texto visível ("Na comanda: remover Barba") |
| Barra da comanda escondida continuava focável pelo Tab | teste de teclado | `inert` enquanto a barra não aparece |
| Foco não voltava para a barra após ESC no painel | teste de foco | foco devolvido no quadro seguinte, depois que a barra deixa de ser `inert` |
| Miniaturas da lightbox liam a mesma descrição duas vezes | revisão de acessibilidade | miniatura com `alt=""`; o botão já é nomeado |
| Fotos embutidas em base64 no JS da prévia (≈1,7 MB num arquivo) | requisito V3 | prévia em pasta, fotos WebP 480/800/1200 com `srcset`, `loading="lazy"` e `decoding="async"` |
| Tarefa longa de ~790 ms após a carga no celular | Lighthouse (TBT) | fila de montagem das animações (`useIdleReady`) |
| Galeria com 7 imagens deixava um buraco no fim da grade | inspeção de capturas | bloco "Leve sua referência" fecha a grade e leva ao agendamento; tamanhos por container query, para caber nos ~150 px do celular de 320 px |
| Lightbox passava da altura da tela em 320×568 | teste "Lightbox inteira dentro da tela" | imagem limitada a 70% da altura da tela; legenda dentro de `figure` |
| Diferenciais "Estrutura de alto padrão" e "Treinamentos contínuos" vinham do anúncio de vagas | auditoria de conteúdo | fora do site até a Bonellos confirmar (`differentials[].confirmed`) |
| Prótese capilar descrita com promessa de resultado ("acabamento natural") | auditoria de conteúdo | texto neutro: aplicação feita na barbearia, detalhes combinados no atendimento |
| alt da cadeira afirmava "couro" sem confirmação | auditoria de conteúdo | "Cadeira de barbeiro capitonê" |
| JSON-LD podia quebrar com `<` num texto | revisão de segurança | `<` escapado como `<` |


## Rodada V4 — Performance, responsividade e entrega em arquivo único (05/12/2026)

Base: V3 (commit `0d02a8a`, backup na tag local `backup/bonellos-v3`). Layout, cores, tipografia, seções e textos aprovados continuam iguais.

**Metodologia** (a mesma da V3, para a comparação valer):
- Build de produção (`next build` + `next start -p 3200`) num contêiner Linux, Chromium headless.
- Lighthouse 13 pela linha de comando, no perfil padrão de celular (Moto G emulado, CPU 4× mais lenta, 4G lento simulado) e no `--preset=desktop`.
- Servidor local sem CDN: são **dados de laboratório**. Os dados de campo (CrUX, percentil 75) só existem com o site publicado e com visitas suficientes.
- Para achar os gargalos: traces do Chromium com CPU 4× mais lenta (tarefas longas, recálculo de estilo e invalidações).

### Diagnóstico (V3)

| Gargalo medido | Efeito |
|---|---|
| No celular, o texto do hero só aparecia depois da intro animada do símbolo, revelada por JavaScript | LCP 3,1–3,2 s |
| A hidratação do React acontecia numa única tarefa longa | 200–460 ms de bloqueio |
| As animações de todas as seções eram montadas logo após a carga, inclusive as que o visitante ainda não alcançou | várias tarefas de 50–130 ms |
| A barra da comanda gravava uma variável CSS no `<html>`. Variáveis CSS são herdadas, então o navegador recalculava o estilo dos ~1.300 elementos | tarefa de ~110 ms |
| O Lenis (scroll suave) rodava também em telas de toque, onde a rolagem já é nativa | laço por quadro e recálculo de estilo da página inteira |

### O que mudou

| Mudança | Arquivos |
|---|---|
| **Hero abaixo de 1024 px:**<br>• textos e menu visíveis desde a primeira pintura;<br>• a palavra "BONELLOS", a cadeira e a luz entram com animação CSS (só `transform`/`opacity`, sem JavaScript);<br>• a intro do símbolo continua no desktop | `components/sections/Hero.tsx`, `app/globals.css` |
| **Efeitos de rolagem e de ponteiro do hero** são montados depois da carga, num momento ocioso | `components/sections/Hero.tsx` |
| **Montagem das animações das seções sob demanda:** cada seção monta quando chega a uma tela de distância da área visível (IntersectionObserver + fila ociosa). A linha do tempo fixada do desktop monta logo após a carga, porque altera a altura da página | `hooks/useIdleReady.ts` e as 11 seções |
| **Hidratação em partes:** cada seção num `<Suspense>` próprio. O HTML é o mesmo, mas o React devolve a vez ao navegador entre as seções | `app/page.tsx` |
| **Lenis só no desktop com mouse**; atributo `data-motion` (sem uso no CSS) removido | `components/SmoothScroll.tsx` |
| **Espaço da barra da comanda:** `padding-bottom` do body e `scroll-padding-bottom` do html gravados diretamente, sem variável herdada, e só quando o valor muda | `components/sections/Booking.tsx`, `app/globals.css` |
| **WhatsApp a um toque no celular:** ícone no header, ao lado da comanda e do menu, sem botão flutuante sobre o conteúdo | `components/sections/Navbar.tsx` |
| **HTML em arquivo único** para enviar por mensagem: `standalone/barbearia-bonellos.html` e `…-trabalhe-conosco.html`, com CSS, JS, fontes e fotos embutidos. A pasta com `srcset` continua sendo a prévia de referência | `scripts/build-html.mjs`, `scripts/standalone/next-image.tsx` |
| **Testes:**<br>• larguras 375×667 e 1280×800 adicionadas (10 no total);<br>• nova verificação "texto do hero e menu visíveis sem JavaScript";<br>• e2e também no arquivo único | `tests/e2e.mjs` |

### Problemas encontrados na inspeção das capturas (e corrigidos)

| Problema | Como apareceu | Correção | Teste novo |
|---|---|---|---|
| Em 320 px, com o ícone novo do WhatsApp, o botão do menu passava 14 px da borda da tela. O teste de rolagem horizontal não pega elementos fixos | capturas em 10 larguras | abaixo de 360 px: margem lateral 16 px, espaçamentos menores e botões de 40 px (acima do mínimo de 24 px da WCAG 2.5.8) | "Header: logo e botões dentro da tela" em todas as larguras |
| No painel da comanda (celular), o botão "×" ficava em cima do "B" do cabeçalho. Já existia na V3 | capturas 390 e 320 | a faixa superior do painel passou a conter o botão inteiro (56 px) | "Painel: botão fechar não se sobrepõe ao cabeçalho da comanda" |

### Resultado

| Verificação | Resultado |
|---|---|
| `tsc --noEmit` | ✓ sem erros |
| `npm run build` | ✓ sem erros. Aviso proposital: `NEXT_PUBLIC_SITE_URL não definido` (domínio pendente) |
| `npm run build:html` | ✓ pasta: index.html 144 KB, app.js 478 KB, fotos 1.110 KB, zip 1.451 KB. Arquivo único: home 1.268 KB, Trabalhe conosco 192 KB. O script confere links locais, ausência de `localhost` e, no arquivo único, ausência de referência a `./assets` ou `./images` |
| `tests/e2e.mjs` no servidor de produção | ✓ **154/154** |
| `tests/e2e.mjs` na prévia em pasta (`file://`) | ✓ **154/154** |
| `tests/e2e.mjs` no arquivo único (`file://…/barbearia-bonellos.html`) | ✓ **154/154** |
| axe-core (WCAG 2.0/2.1/2.2 A e AA + boas práticas) | ✓ **0 violações** em home desktop, home celular, menu celular, painel da comanda, lightbox e Trabalhe conosco. "A revisar": `color-contrast` em textos sobre foto ou gradiente, que o axe não calcula sozinho |
| Capturas (`screenshots/v4/`, 109 imagens) | 320, 360, 375, 390, 430, 768, 1024, 1280, 1440 e 1920 px, mais lightbox, barra e painel da comanda e menu. Conferidos em especial o header em 320 px e o painel em 390 e 320 px |

### Lighthouse 13 — V3 × V4 (mesmo método)

| Página / perfil | V3 desempenho | **V4 desempenho (rodada final)** | V3 → V4 LCP | V3 → V4 TBT | CLS |
|---|---|---|---|---|---|
| `/` celular (V3: 3 execuções, V4: 5) | 81 · 83 · 84 | **93 · 95 · 96 · 95 · 95** | 3,1–3,2 s → **0,9 s** | 390–480 ms → **210–310 ms** | 0 → 0 |
| `/` desktop (2 execuções) | 100 · 100 | **100 · 100** | 0,7 s → 0,7 s | 20 ms → 10 ms | 0 → 0 |
| `/trabalhe-conosco` celular | 95 | **98** | 0,8 s → 0,8 s | 250 ms → 180 ms | 0 → 0 |
| `/trabalhe-conosco` desktop | 100 | **100** | 0,2 s → 0,2 s | 10 ms → 0 ms | 0 → 0 |

Todas as execuções da V4, sem descarte (mesmo código, celular `/`):
- rodada 1: 95 · 94 · 97 · 96;
- rodada 2, com a máquina ocupada por outro processo: 96 · 89 · 93 · 91 (TBT 210–450 ms);
- rodada final, máquina ociosa: 93 · 95 · 96 · 95 · 95.

A nota de desempenho no celular varia entre execuções por causa do TBT. O LCP (0,9 s) e o CLS (0) ficaram iguais em todas.

- **Acessibilidade, Boas práticas, SEO e Navegação por agentes:** 100 em todas as execuções da V4.
- **Metas do pedido:**
  - LCP ≤ 2,5 s e CLS ≤ 0,1: **atingidos em laboratório**.
  - Desempenho 95–100: atingido no desktop e na página Trabalhe conosco. Na home, no celular, a rodada final ficou entre 93 e 96 (mediana 95); considerando todas as rodadas, de 89 a 97. Não está garantido em toda execução.
  - INP ≤ 200 ms: só pode ser medido com o site publicado. O TBT de laboratório (210–310 ms na rodada final, celular emulado com CPU 4× mais lenta) é o indicador mais próximo.
- **O que ainda pesa no celular:** a avaliação dos scripts do Next.js e do React (≈ 130–170 ms numa tarefa, CPU 4× mais lenta) e o primeiro cálculo de estilo e layout da página (≈ 1.300 elementos). É o custo-base da plataforma. Reduzir mais exigiria trocar a stack ou cortar conteúdo, o que não foi feito.

## Rodada V5 — Revisão e correção total (06/12/2026)

Base: V4 (commit `8f8db34`). Trabalho feito sobre a versão existente: identidade visual, textos, serviços e dados comerciais mantidos.

**Metodologia:** a mesma da V4 (build de produção local, Chromium headless, Lighthouse 13 no perfil padrão de celular e no `--preset=desktop`), mais três medições novas, todas no repositório:

| Teste novo | O que mede |
|---|---|
| `tests/audit.mjs` | âncoras sem alvo, links sem destino, `target`/`rel` dos externos, conteúdo misto, imagens quebradas, sem `alt` ou maiores que o necessário (largura real do arquivo baixado × tamanho na tela × densidade), IDs duplicados, H1 e saltos de título, controles sem nome, console, requisições com falha ou a outros domínios, iframes sem ação do usuário. Em 4 telas (360@2x, 390@3x, 1440@1x, 1920@2x) e na página Trabalhe conosco |
| `tests/inp.mjs` | tempo entre o toque e a próxima pintura (Event Timing API, a mesma base do INP) em 13 interações, no celular emulado com CPU 4× mais lenta |
| `tests/contrast.mjs` | contraste dos textos sobre foto ou gradiente, que o axe deixa "a revisar": cada texto é fotografado com e sem a cor do texto, e o contraste é calculado contra os pixels reais do fundo (percentil 5) |

### Problemas encontrados e corrigidos

| Problema | Como foi encontrado | Correção |
|---|---|---|
| Três toques acima de 200 ms no celular (CPU 4×): adicionar serviço 256 ms, abrir o painel da comanda 240 ms, abrir imagem da galeria 232 ms | `tests/inp.mjs`, depois traces e Long Animation Frames: o GSAP lia o estilo calculado no meio do toque (forçando recálculo de estilo e layout), o foco era movido na mesma tarefa e a barra da comanda lia `offsetHeight` | Painel e lightbox entram com animação CSS (`transform`/`opacity`, no compositor); o foco vai para o painel logo após a primeira pintura (`lib/after-paint.ts`); o espaço da barra é calculado em CSS (`max(80px, 68px + área segura)`); a troca de foto do agendamento só anima a partir de 1024 px, onde ela existe |
| A cópia invisível da comanda lateral era refeita a cada toque no celular | Profiler (pior caso do primeiro "Adicionar": 216 ms em 1 de 5 execuções) | A comanda lateral só é montada a partir de 1024 px |
| A faixa de valores rodava no JavaScript a cada quadro, também no celular | Trace: tarefas por quadro com a página parada | Em telas de toque, animação CSS no compositor, pausada fora da tela. No desktop continua reagindo à rolagem |
| O botão de pausa da faixa só aparecia com o mouse por cima: no celular não havia como pausar (WCAG 2.2.2) | Revisão do código ao trocar a faixa | Visível em telas sem hover |
| No desktop, o selo "Imagem ilustrativa" da foto do agendamento ficava escondido atrás do nome do serviço. Já existia na V3 | `tests/contrast.mjs` mediu 1,68:1; a captura mostrou só "…ativa" | Selo no canto direito (como nos serviços) |
| Desfoque de fundo na tela inteira no lightbox (fundo já 95% opaco) e no painel | Revisão das camadas | Removido: o efeito quase não aparecia e custa GPU em aparelhos modestos |
| Galeria em telas largas: `sizes="25vw"`, mas a grade para de crescer em 1600 px | `tests/audit.mjs` (1920@2x) | `sizes` limitado à largura real da coluna (galeria e serviços); prévia em pasta ganhou a largura 640 |
| A prévia em pasta não serve para publicar (Lighthouse celular 72, LCP 5,3 s num servidor estático) | Lighthouse na própria pasta | Nova **exportação estática do Next.js** (`npm run export`), com o mesmo código e desempenho do build de produção (abaixo) |

### Exportação estática para publicação (`npm run export`)

- Gera `out/` e `standalone/barbearia-bonellos-publicacao.zip`: HTML pré-renderizado, JS do Next dividido por seção, CSS, fontes, `robots.txt`, `sitemap.xml`, `404.html`, ícones.
- Fotos em WebP nas 9 larguras do site, via loader próprio (`lib/static-image-loader.ts`); originais fora do pacote.
- Cabeçalhos de segurança e cache em `.htaccess` (Apache/cPanel/Hostinger) e `_headers` (Netlify/Cloudflare Pages).
- O script confere que toda referência local existe, sem `localhost` e sem `http://`.
- Testada com `scripts/serve-static.mjs` (servidor local com gzip, barra final e 404, como numa hospedagem).

### Resultados (código final, commit `6c52609`)

Tudo abaixo foi executado de verdade nesta rodada; nenhuma execução foi descartada.

**Testes automáticos**

| Teste | Alvo | Resultado |
|---|---|---|
| `tests/e2e.mjs` (166 verificações, 12 larguras: 320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1366, 1440, 1920) | build de produção | 166/166 |
| | prévia em pasta (`file://`) | 166/166 |
| | arquivo único `barbearia-bonellos.html` | 166/166 |
| | exportação estática (servida por `serve-static.mjs`) | 166/166 |
| `tests/audit.mjs` | produção e exportação | 0 erros, 0 avisos (o aviso de imagem grande em 1920@2x da rodada anterior foi resolvido pelo `sizes`) |
| `tests/contrast.mjs` | 390 e 1440 px | todos os textos sobre foto/gradiente ≥ 4,5:1 (≥ 3:1 nos grandes) |
| axe-core WCAG 2.2 AA | home desktop, home mobile, menu mobile, painel da comanda, lightbox, Trabalhe conosco | 0 violações nos 6 estados |
| TypeScript (`tsc --noEmit`) e `next build` | — | sem erros |

**Tempo de resposta ao toque (`tests/inp.mjs`, celular 390×844, CPU 4×, 5 execuções, pior valor)**

| Interação | Início da V5 | Rodada intermediária | Final |
|---|---|---|---|
| Adicionar serviço à comanda | 256 ms | 216 ms | **104 ms** |
| Abrir painel da comanda | 240 ms | 104 ms | 112 ms |
| Abrir imagem da galeria | 232 ms | 176 ms | 144 ms |
| Abrir / fechar menu | — | — | 104 / 120 ms |
| Demais 8 interações (digitar, horário, enviar WhatsApp, fechar painel, navegar e fechar galeria, mapa) | — | — | 40–88 ms |

Pior interação: **144 ms** (meta ≤ 200 ms). É medição de laboratório; o INP real só existe com o site publicado e visitantes reais.

**Lighthouse 13 (servidor local)**

| Página | Rodada | Desempenho | Acess. / Boas práticas / SEO / Agentic | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| Home, celular | V4 final | 93, 95, 96, 95, 95 | 100 | 0,9 s | 210–310 ms | 0 |
| Home, celular | V5 intermediária (antes da comanda só no desktop) | 95, 93, 97, 96, 95 | 100 | 0,9 s | 190–330 ms | 0 |
| Home, celular | **V5 final, build de produção** | **93, 95, 95, 96, 95** | 100 | 0,9 s | 210–330 ms | 0 |
| Home, celular | **V5 final, exportação estática** | **97, 96, 97** | 100 | 0,9 s | 180–210 ms | 0 |
| Home, celular | V5 intermediária, exportação | 98, 92, 97 | 100 | 0,9 s | — | 0 |
| Home, desktop | V5 final (produção 2×, exportação 1×) | 100, 100, 100 | 100 | 0,7 s | 0 ms | 0 |
| Trabalhe conosco, celular | V5 final (produção / exportação) | 98 / 99 | 100 | 0,8 s | 170 / 120 ms | 0 |
| Trabalhe conosco, desktop | V5 final | 100 | 100 | 0,2 s | 10 ms | 0 |

Leitura honesta: LCP (0,7–0,9 s) e CLS (0) estão bem dentro das metas em todas as execuções. A nota de desempenho no celular ficou entre 92 e 98; 2 das 16 execuções de celular desta rodada ficaram abaixo de 95 (93 e 92). O que separa a nota de 100 é o TBT (tempo de processamento do JavaScript na carga, 120–330 ms com CPU 4× mais lenta): GSAP, Lenis e React ainda somam ~990 KB de JS antes da compressão, divididos por seção.

**Exportação estática:** 5 páginas HTML, 4186 KB no total; JS 994 KB (dividido por seção); fotos: 63 arquivos WebP em 9 larguras (2791 KB); pacote `standalone/barbearia-bonellos-publicacao.zip` com 3296 KB. O script confirmou que todas as referências locais existem, sem `localhost` nem `http://`.

## Rodada V6 — Otimização técnica final (06/12/2026)

Base: V5 (commit `7036786`). Nada foi redesenhado. Visual, textos, animações, comanda e WhatsApp foram mantidos. As medições são todas por HTTP com compressão gzip, como numa hospedagem (`scripts/serve-static.mjs`). Nenhuma foi feita abrindo o arquivo direto do disco.

### Diagnóstico

O arquivo único `barbearia-bonellos.html` pesa 1,29 MB porque leva tudo dentro: fotos em Base64 (uma largura, 800 px), fontes, CSS e JS. É assim de propósito, para a prévia abrir com dois cliques ou ser enviada por mensagem. **Para publicar, o projeto já tem a versão separada em arquivos** (`npm run export` → `barbearia-bonellos-publicacao.zip`): HTML pré-renderizado, JS e CSS do Next divididos por seção, fontes WOFF2 à parte, fotos em várias larguras com `srcset`/`sizes`, carga preguiçosa e cache longo. Esta rodada mediu as duas versões lado a lado e otimizou a de publicação.

### Mudanças

| Mudança | Por quê | Arquivos |
|---|---|---|
| Fotos em **AVIF**, com WebP de reserva, via `<picture>` | Medido nas 7 fotos a 1080 px: WebP q70 = 508 KB, PSNR 38,6 dB; AVIF q50 = 346 KB, PSNR 40,0 dB. Fica 32% menor **com fidelidade maior** (PSNR mais alto = mais próximo do original). Navegadores sem AVIF recebem o WebP | `components/ui/ExportPicture.tsx`, `lib/static-image-loader.ts`, `components/ui/MediaSlot.tsx`, `scripts/export-static.mjs` |
| Fotos na pasta `assets/images/` (antes `_img/`) | Organização pedida; nomes legíveis por largura (`foto-640.avif`) | idem |
| **Lenis** (rolagem suave) baixado só no desktop | No celular ele nunca era ligado, mas vinha no pacote inicial | `components/SmoothScroll.tsx` |
| `.htaccess` declara os tipos `image/avif`, `image/webp`, `font/woff2`; cache de 30 dias também para `.avif` | Apache antigo não conhece AVIF e serviria o arquivo com o tipo errado | `scripts/export-static.mjs` |
| `.nojekyll` no pacote | O GitHub Pages ignora pastas iniciadas por `_` (como `_next/`) sem ele | idem |
| `PUBLICAR.txt` com o mapa das pastas e o aviso de que o site vai na raiz do domínio | Os endereços começam em `/` | idem |
| Novo teste `tests/weight.mjs` (`npm run test:weight`) | Requisições e bytes transferidos (primeira tela e página inteira), formato das imagens e carga em 4G lento e 3G, com celular emulado e CPU 4× | `tests/weight.mjs` |
| Novo item no e2e: a comanda persiste ao recarregar a página | A persistência (localStorage) existia, mas não estava coberta por teste | `tests/e2e.mjs` (167 verificações) |
| `serve-static.mjs` aceita outra pasta e não cai num 404 sem página própria | Necessário para medir o arquivo único por HTTP | `scripts/serve-static.mjs` |

Avaliado e **não mudado**:
- **Fontes:** já são WOFF2, só com o subconjunto latino, `font-display: swap` e pré-carregadas (81 KB as duas). O site usa pesos de 400 a 900, então cortar o eixo variável quase não reduziria nada.
- **GSAP:** continua no celular porque move as animações de entrada. Tirá-lo mudaria o site.
- **Pastas `_next/static/chunks` e `_next/static/media`:** continuam como estão. Fazem o papel de `assets/js`, `assets/css` e `assets/fonts`, e renomeá-las quebraria o carregamento sob demanda do Next.

### Peso transferido (medido, `tests/weight.mjs`, iPhone 13 emulado)

| Versão | Primeira tela | Página inteira (rolada até o fim) | Imagens |
|---|---|---|---|
| Arquivo único (antes) | 1 requisição, **621 KB** (1,29 MB sem compressão; inclui todas as fotos) | 1 requisição, 621 KB | embutidas em Base64 |
| Pacote V5 (WebP) | 13 requisições, 348 KB | 23 requisições, 921 KB | 10 × WebP, 573 KB |
| **Pacote V6 (AVIF)** | 13 requisições, **343 KB** (JS 224, fontes 81, HTML 25, CSS 14) | 23 requisições, **725 KB** | 10 × AVIF, **382 KB** |

Na primeira tela, o pacote transfere 45% menos que o arquivo único, e nenhuma foto vem junto com o HTML. A galeria e os serviços só baixam ao chegar perto da tela. As fotos da página inteira caíram 33% com o AVIF.

### Rede lenta (medido, celular emulado, CPU 4×)

| Versão | Rede | Primeira pintura | LCP | Documento pronto (DOMContentLoaded) | Carga completa |
|---|---|---|---|---|---|
| Arquivo único | 4G lento (1,6 Mbps, 150 ms) | 0,8 s | 0,8 s | 3,9 s | 4,0 s |
| Pacote V6 | 4G lento | 0,9 s | 0,9 s | **0,6 s** | **2,1 s** |
| Arquivo único | 3G (400 kbps, 400 ms) | 2,5 s | 2,6 s | 13,7 s | 13,7 s |
| Pacote V6 | 3G | **1,9 s** | **1,9 s** | **1,9 s** | **7,7 s** |

No 3G, o arquivo único mostra o texto do topo em 2,5 s, mas o documento só termina de chegar em 13,7 s (621 KB num arquivo só); no pacote, em 1,9 s. A "carga completa" do pacote inclui fotos e scripts carregados depois da primeira tela.

### Correção encontrada durante a medição: salto de layout no arquivo único

O Lighthouse do arquivo único por HTTP mediu CLS 0,198 no desktop. Causa: a fonte reserva gerada pelo next/font imita as medidas da fonte real a partir da Arial (`src:local(Arial)`). Onde não há Arial, a reserva falhava, e o título gigante do hero crescia ~56 px quando a fonte real chegava. Correção: Liberation Sans e Arimo, que têm as mesmas medidas da Arial, entram como alternativas, no arquivo único e no pacote (`scripts/build-html.mjs`, `scripts/export-static.mjs`). Medido de novo: **CLS 0,198 → 0,043** no desktop. Testei antes `font-display: block`, que não resolveu e foi descartado.

### Lighthouse 13 por HTTP (servidor local com gzip, 3 execuções de cada; nenhuma descartada)

| Versão | Dispositivo | Desempenho | Acess. | Boas práticas | SEO | Agentic | LCP | TBT | CLS | Requisições | Transferido |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Arquivo único, **antes** da correção da fonte | celular | 71, 73, 73 | 100 | 100 | 100 | 98 | 4,1 s | 200–280 ms | 0,078 | 4 | 621 KB |
| | desktop | 89, 89, 89 | 97, 97, 100 | 100 | 100 | 81 | 0,8 s | 0–20 ms | 0,198 | 5 | 621 KB |
| Arquivo único, **final** | celular | 77, 77, 73 | 100 | 100 | 100 | 100 | 4,0–4,1 s | 110–230 ms | 0,007 | 4 | 622 KB |
| | desktop | 99, 99, 99 | 100, 97, 97 | 100 | 100 | 100 | 0,8 s | 0–10 ms | 0,043 | 5 | 622 KB |
| Pacote V5 (WebP), rodada anterior | celular | 97, 96, 97 | 100 | 100 | 100 | 100 | 0,9 s | 180–210 ms | 0 | — | — |
| Pacote V6 (AVIF), primeira medição | celular | 96, 95, 94 | 100 | 100 | 100 | 100 | 0,9 s | 230–300 ms | 0 | 15 | 344 KB |
| | desktop | 100, 100, 100 | 100 | 100 | 100 | 100 | 0,7 s | 0–10 ms | 0 | 16 | 371 KB |
| **Pacote V6 final** | celular | **92, 96, 96** | 100 | 100 | 100 | 100 | **0,9 s** | 240–360 ms | **0** | 15 | **344 KB** |
| | desktop | **100, 100, 100** | 100 | 100 | 100 | 100 | 0,7 s | 0–10 ms | 0 | 16 | 371 KB |
| Pacote V6 final, Trabalhe conosco | celular / desktop | 95 / 100 | 100 | 100 | 100 | 100 | 0,8 / 0,2 s | 250 / 10 ms | 0 | 13 | 246 KB |

Leitura:
- O arquivo único não chega à meta no celular (73–77; LCP 4,0 s no 4G lento simulado do Lighthouse): o navegador precisa baixar 622 KB antes de pintar o topo. É limite do formato, não do código.
- O pacote de publicação fica com LCP 0,9 s e CLS 0 em todas as execuções. A nota no celular variou entre 92 e 96. Diferença entre execuções: o TBT (processamento do JavaScript na carga, CPU 4× mais lenta), que variou de 240 a 360 ms. As fotos em AVIF não entram na primeira tela do celular, então não mudam a nota; mudam o peso total da visita (−33% em imagens).
- Os 97 de acessibilidade do arquivo único no desktop são o botão "Agendar" do topo medido **durante a animação de entrada** (contraste 4,48:1 contra 4,5:1, enquanto o botão ainda está aparecendo). O pacote não teve essa medição em nenhuma das 3 execuções, e o axe com a página parada marca 0 violações.
- O INP não é medido pelo Lighthouse em carga de página. Laboratório (`tests/inp.mjs`, pacote V6, 3 execuções): pior interação 144 ms (meta ≤ 200 ms). Foi medido antes da correção da fonte reserva, que só muda CSS.

### Testes funcionais (executados nesta rodada)

| Teste | Alvo | Resultado |
|---|---|---|
| `tests/e2e.mjs`, 167 verificações em 12 larguras (320–1920) | build de produção, prévia em pasta, arquivo único, pacote de publicação | 167/167 em todos; pasta, arquivo único e pacote repetidos depois da correção da fonte: 167/167 |
| Comanda (dentro do e2e) | — | adicionar e remover; sem duplicidade; persiste ao recarregar; comanda vazia bloqueia o envio; nome obrigatório com erro ligado ao campo; campos opcionais (dia, observações); profissional "Sem preferência"; preferência de horário (clique e setas); mensagem com todos os campos; número 5545988091053; acentos e símbolos codificados; sem afirmar reserva ("Aguardo a confirmação"); confirmação honesta após envio. O `window.open` é interceptado: nenhuma mensagem real foi enviada |
| Link Trabalhe conosco | arquivo único: `./barbearia-bonellos-trabalhe-conosco.html` (existe em `standalone/`); pacote: `/trabalhe-conosco/` | abre a página nos 4 alvos |
| `tests/audit.mjs` | pacote | 0 erros, 0 avisos (imagens, links, IDs, títulos, console, requisições) |
| `tests/contrast.mjs` | pacote | aprovado |
| axe WCAG 2.2 AA, 6 estados | pacote | 0 violações |
| `tests/inp.mjs` (3 execuções) | pacote | pior 144 ms |
| `tests/weight.mjs` | arquivo único e pacote | tabelas acima |

### SEO

- `robots.txt` e `sitemap.xml` existem no pacote. Schema.org `BarberShop` com nome, telefone, endereço, geo, mapa e Instagram, todos de fontes verificadas.
- **Canonical, `og:url`, `og:image`, `twitter:image` e `url`/`image` no Schema dependem do domínio**, que não foi informado. O código já os gera quando `NEXT_PUBLIC_SITE_URL` é definido (`lib/seo.ts`). Nenhum domínio foi inventado.
- Nota do Google (4,9 / 174): não foi possível reconferir em 06/12/2026 (a busca na web não trouxe a ficha). O site só mostra a nota até 120 dias depois de `business.google.checkedAt`.
- A busca encontrou um cadastro de CNPJ com outro endereço para a filial de Cascavel (Rua Recife, 1316). O site não foi alterado; ficou registrado em `PENDENCIAS.md` (item 4b).

## Rodada V7 — Imagens externas validadas arquivo por arquivo (06/12/2026)

Pedido: corrigir o `barbearia-bonellos (5).html`, descrito como tendo 56 referências AVIF sem os arquivos, 14 `<picture>` sem `<img>` e as fotos em Base64 em `window.__BONELLOS_IMG`. **Esse arquivo não chegou a este ambiente.** Os dois HTML gerados pelo projeto foram conferidos:
- `index.html` do pacote de publicação: 14 `<picture>`, todos com `<img>`; 56 endereços AVIF, todos existentes em `assets/images/`; nenhuma imagem em Base64.
- `barbearia-bonellos.html` (arquivo único): sem `<picture>` e sem AVIF; fotos em Base64 de propósito, para abrir sem pasta.

O arquivo auditado mistura os dois (o HTML do pacote não tem `__BONELLOS_IMG`; o arquivo único não tem `<picture>`). O provável é ter sido o `index.html` separado da pasta `assets/` ou uma edição feita fora do projeto. O trabalho foi feito no código-fonte, que gera os dois.

### O que foi corrigido de fato

| Problema real encontrado | Correção |
|---|---|
| O `srcset` declarava `1920w`, mas o arquivo tinha 1504 px (o original; nada era ampliado, mas a largura declarada estava errada) | `scripts/image-dims.mjs` lê as dimensões reais (`data/image-dims.json`); cada foto é gerada só em larguras até a do original: 96, 160, 256, 384, 640, 828, 1080, 1280 e **1504**, e o `srcset` declara exatamente essas |
| O `<img>` não tinha `width`/`height` (o `next/image` com `fill` não os emite) | `width="1504" height="2024"`, a proporção real das fotos |
| Só havia `<source>` AVIF; o WebP vinha apenas no `<img>` | `<source type="image/avif">` + `<source type="image/webp">` + `<img>` (src WebP 828 px, srcset, sizes, alt, width, height, `loading`, `decoding="async"`) |
| O `src` de reserva era a maior largura | Passa a ser a de 828 px |

Arquivos: `components/ui/ExportPicture.tsx`, `scripts/image-dims.mjs`, `data/image-dims.json`, `scripts/export-static.mjs`, `lib/static-image-loader.ts`.

### Validação das imagens (`tests/images.mjs`, novo; servidor HTTP com gzip)

| Verificação | Resultado |
|---|---|
| Estrutura dos 14 `<picture>`: AVIF + WebP com srcset e sizes, `<img>` com src, srcset, sizes, alt, width, height, loading e `decoding="async"` | 14/14 |
| 126 arquivos citados (63 AVIF + 63 WebP), baixados um a um: HTTP 200, `Content-Type` do formato, assinatura real (`ftypavif` / `RIFF…WEBP`), largura real igual à declarada, proporção igual à do `<img>` | 126/126 |
| Celular 390 px, página rolada até o fim: fotos exibidas carregadas | 10/10, todas em AVIF |
| Celular: fotos que só existem no desktop (3 fundos dos serviços, foto lateral do agendamento) | 4 ocultas, **nenhuma baixada** |
| Desktop 1440 px, com hover nos serviços (as fotos de fundo só carregam quando reveladas) | 14/14 carregadas, todas em AVIF |
| Navegador sem AVIF (simulado removendo as `<source>` AVIF; só há Chromium aqui) | 10/10 carregam pelo WebP |
| Respostas 4xx/5xx | nenhuma |
| Cache das fotos | `public, max-age=2592000, stale-while-revalidate=86400` (30 dias). JS, CSS e fontes: 1 ano, `immutable` |

Arquivo único: continua com as fotos em Base64 (800 px). É o formato dele: um só arquivo, sem pasta. Para publicar, o pacote é a versão sem Base64 e sem `__BONELLOS_IMG`.

### Peso (medido, `tests/weight.mjs`)

| | HTML | Primeira tela | Página inteira |
|---|---|---|---|
| Arquivo único | 1.301 KB (622 KB comprimido) | 622 KB, 1 requisição | 622 KB |
| **Pacote V7** | **187 KB (25 KB comprimido)** | **344 KB**, 13 requisições, nenhuma foto | 726 KB, 23 requisições (fotos 382 KB, todas AVIF) |

Primeira tela: o elemento principal (LCP) é texto: o parágrafo do topo no celular e a palavra gigante no desktop (Lighthouse). Não há foto na primeira tela, então nenhuma foto é pré-carregada; as duas fontes do título são.

### Testes funcionais

- `tests/e2e.mjs` (167 verificações, 12 larguras: 320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1366, 1440, 1920): pacote por HTTP 167/167; arquivo único 167/167. Inclui menu, navegação, comanda (adicionar, remover, persistência, validação, nome obrigatório, campos opcionais, profissional, horário), mensagem e número do WhatsApp (abertura interceptada: nenhuma mensagem real enviada), confirmação, galeria e lightbox, mapa sob demanda, links externos, rodapé e Trabalhe conosco.
- `/trabalhe-conosco/` existe no pacote (`trabalhe-conosco/index.html`) e abre a partir do rodapé por HTTP. Em Apache funciona pelo `DirectoryIndex index.html` do `.htaccess`. Netlify, Cloudflare Pages e GitHub Pages servem `index.html` de pasta por padrão.
- `tests/audit.mjs`: 0 erros, 0 avisos. axe WCAG 2.2 AA: 0 violações em 6 estados. INP de laboratório: pior interação 168 ms (meta ≤ 200 ms).

### Lighthouse 13 (pacote V7, servidor HTTP local; nenhuma execução descartada)

| Página | Execuções | Desempenho | Acess. / Boas práticas / SEO / Agentic | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| Início, celular | 6 | 90, 93, 96, 93, 97, 98 | 100 em todas | 0,9 s | 180–420 ms | 0 |
| Início, desktop | 3 | 100, 100, 100 | 100 | 0,7 s | 0–10 ms | 0 |
| Trabalhe conosco, celular / desktop | 1 / 1 | 96 / 100 | 100 | 0,8 / 0,2 s | 230 / 40 ms | 0 |

A nota no celular variou de 90 a 98: 3 das 6 execuções ficaram abaixo de 95. A variação vem toda do TBT (processamento do JavaScript na carga, com CPU 4× mais lenta). LCP e CLS ficaram iguais em todas. As mudanças desta rodada estão nas imagens, que não entram na primeira tela.

### SEO

- `robots.txt`: `User-Agent: *` / `Allow: /`. `sitemap.xml`: válido, mas **vazio**. O protocolo exige URLs absolutas, e sem domínio não há o que listar.
- Canonical, `og:url`, `og:image`, `twitter:image` e `url`/`image` do Schema: **não emitidos, porque o domínio não foi informado**. O código os gera ao definir `NEXT_PUBLIC_SITE_URL` (`lib/seo.ts`, `app/sitemap.ts`, `app/robots.ts`). O `robots.txt` passa a citar o sitemap, e o sitemap lista `/` e `/trabalhe-conosco/`. Nenhum domínio foi inventado.

### Achado registrado (não alterado)

Sem JavaScript, as seções abaixo da primeira tela ficam ocultas. O Next envia essas seções carregadas sob demanda em blocos `<div hidden>`, que um script curto revela. Visitantes e o Google executam JavaScript, então não há efeito prático. Leitores que não executam JS (alguns robôs de pré-visualização de links) só veem o topo e os metadados.

## Rodada V8 — Reestruturação e otimização profissional (15/12/2026)

Pedido: auditoria completa em 15 frentes, preservando a identidade. O que já estava resolvido nas rodadas anteriores foi conferido de novo pelos testes; abaixo, só o que foi encontrado e mudado agora.

### Problemas encontrados

| Problema | Como foi encontrado | Impacto |
|---|---|---|
| 10 das 12 seções (Marquee até o rodapé) chegavam no fim do HTML, dentro de `<div hidden>`, e um script do React as movia para o lugar, com atraso proposital de até 2,3 s | Leitura do `out/index.html`: 11 marcadores `<!--$?-->` e 11 blocos `hidden id="S:…"` | Sem JavaScript, só a primeira tela aparecia; a ordem do código não era a ordem da página |
| 19 avisos do GSAP no console a cada carga ("Invalid scope", "GSAP target not found") | Console no navegador; rastreado no servidor de desenvolvimento até `Team` | A seção Equipe, vazia, criava animações sem elemento |
| `sessionStorage` sem proteção no hero | Revisão de código | Com cookies/armazenamento bloqueados, o erro podia travar a cortina de abertura sobre a página |
| Agendamento: dia em texto livre, "Profissional" com uma única opção, nenhum resumo antes de enviar, formulário perdido ao recarregar, sem saída se o navegador bloqueasse a janela do WhatsApp, nome de 1 letra aceito | Revisão do fluxo contra o pedido (seção 6) | Pedido menos claro para a barbearia e mais atrito para o cliente |
| Comanda salva sem versão | Revisão de código | Um formato futuro ou corrompido não teria como ser identificado |
| Título e descrição sem "barbearia em Cascavel" | Revisão de SEO local | Termo principal de busca ausente do título |

### O que mudou

| Mudança | Arquivos |
|---|---|
| Seções colocadas no lugar já na geração (pacote e arquivo único); o React continua hidratando em partes. Sem JS: 11 seções + rodapé visíveis (antes: só o topo). Com JS: nenhum erro de hidratação | `scripts/inline-suspense.mjs` (novo), `scripts/export-static.mjs`, `scripts/build-html.mjs` |
| Comanda: data com calendário (mínimo hoje; mostra o dia da semana), profissional de preferência em texto livre (vira escolha quando houver equipe), período, observações, "Ver a mensagem que será enviada", validação de nome (≥ 2 letras) e de data passada, "Esvaziar comanda", confirmação após o envio com link "Abrir de novo" | `components/booking/Comanda.tsx`, `lib/whatsapp.ts`, `lib/booking/channels.ts` |
| Mensagem do WhatsApp: "pedir um horário", data como "sábado, 19/12/2026", período, e fecho "Fico no aguardo da confirmação do horário pela equipe" | `lib/whatsapp.ts` |
| Armazenamento: comanda `{ v: 2, ids }` em localStorage (lista antiga convertida), formulário em sessionStorage; ids inexistentes, duplicados, tipos errados, JSON corrompido e datas passadas descartados; nada é gravado antes de restaurar | `components/booking/BookingContext.tsx` |
| Hero: leitura/escrita do sessionStorage protegidas | `components/sections/Hero.tsx` |
| Equipe: sem profissionais cadastrados, nada é montado (zero avisos no console) | `components/sections/Team.tsx` |
| SEO local: título "Barbearia Bonellos em Cascavel-PR \| Corte, barba e prótese capilar"; descrição com "barbearia", "corte masculino", "barba", "prótese capilar" e "Vila Tolentino"; H1 com "barbearia em Cascavel"; Schema `BarberShop` com `areaServed` e `hasOfferCatalog` (4 serviços, sem preço). "Melhor barbearia" não foi usado: é afirmação que o site não pode comprovar | `app/layout.tsx`, `components/sections/Hero.tsx`, `lib/seo.ts` |
| Testes: e2e de 167 para 178 verificações (data, resumo = mensagem enviada, link de reserva, persistência do formulário, dados corrompidos, formato antigo, esvaziar) | `tests/e2e.mjs`, `tests/inp.mjs` |

### Resultados (pacote `npm run export`, servidor HTTP local com gzip)

| Teste | Resultado |
|---|---|
| e2e no pacote | 178/178 |
| e2e no arquivo único | 178/178 |
| Imagens (`tests/images.mjs`): 126 arquivos, estrutura dos `<picture>`, AVIF no celular e desktop, WebP sem AVIF | aprovado |
| Auditoria (links, IDs, títulos, alt, console, requisições externas) | 0 erros |
| Contraste (`tests/contrast.mjs`) | aprovado |
| axe (6 estados) | 0 violações |
| Console ao carregar a página | 0 avisos (antes: 19) |
| Sem JavaScript | 11 seções + rodapé visíveis |
| Ultrawide 2560×1440 e 3440×1440 | sem rolagem horizontal; conteúdo limitado a 1600 px e centralizado; a palavra "BONELLOS" do hero ocupa a largura toda de propósito |
| INP de laboratório (celular, CPU 4×), 5 execuções isoladas | pior toque 160 ms. Uma execução anterior, com outro teste de navegador rodando ao mesmo tempo, deu 240 ms (adicionar serviço) e 232 ms (abrir painel): descartada como medição contaminada, registrada aqui |
| Peso | primeira tela 346 KB (13 req.); página inteira 728 KB (fotos 382 KB, todas AVIF); 4G lento: LCP 1,0 s; 3G: LCP 1,9 s |

Lighthouse 13 (nenhuma execução descartada):

| Página | Desempenho | Acessib. | Boas práticas | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Início, celular ×3 | 93 / 96 / 95 | 100 | 100 | 100 | 0,9 s | 250–320 ms | 0 |
| Início, desktop ×3 | 100 / 100 / 100 | 97 / 100 / 100 | 100 | 100 | 0,7 s | 0–10 ms | 0 |
| Trabalhe conosco, celular / desktop | 96 / 100 | 100 | 100 | 100 | 0,8 / 0,2 s | 210 / 0 ms | 0 |
| Arquivo único, celular / desktop | 73 / 99 | 100 | 100 | 100 | 4,1 / 0,8 s | 230 / 0 ms | 0,007 / 0,044 |

O 97 de acessibilidade (1 de 3 execuções no desktop) é o botão dourado "Agendar horário" do topo medido durante a animação de entrada (contraste 3,97 com o fundo ainda semitransparente). Em repouso ele passa; nas outras duas execuções, 100.

### Não verificado

- Safari/iOS e Firefox reais, leitores de tela reais, abertura do app do WhatsApp e chegada da mensagem.
- O mapa do Google não carrega neste ambiente (rede bloqueia `www.google.com`); o teste confere que ele só é pedido após o clique.

## Limitações conhecidas / não verificado

- **Fotos**: os 8 retratos recebidos são ilustrações por IA. No site aparecem como "Inspirações" com selo e aviso; o "antes e depois" foi retirado. Pendência 🔴 em `PENDENCIAS.md`.
- **Fotos do espaço** (recepção, salão, fachada, mãos do barbeiro, prótese): continuam faltando. Aparecem como bloco escuro decorativo, sem texto técnico.
- **Navegadores**: testado apenas em Chromium (celulares emulados). Safari/iOS real, Firefox e aparelhos físicos não foram testados.
- **Core Web Vitals de campo**: não medidos (site não publicado). Lighthouse é medição de laboratório em servidor local.
- **LCP no celular**: resolvido na V4 (laboratório 0,9 s; era 3,1–3,2 s na V3).
- **INP**: só existe em campo, com o site publicado. No laboratório (V5), o pior toque em 13 interações foi 144 ms no celular emulado com CPU 4×; o TBT da carga ficou em 120–330 ms.
- **Nota de desempenho no celular**: varia entre execuções (V5 final: 93–96 no build de produção, 96–97 na exportação; 92–98 somando as rodadas da V5). A meta de 95–100 não está garantida em toda medição.
- **Arquivo único** (`barbearia-bonellos.html`): serve para prévia, não para publicar. Ele leva fotos (uma largura, 800 px), fontes, CSS e JS dentro de 1,27 MB (622 KB comprimido). No celular, o Lighthouse dá 73–77 e LCP 4,0 s, porque o arquivo inteiro precisa chegar antes da primeira tela. Para publicar, use o pacote (`npm run export`): 343 KB na primeira tela, LCP 0,9 s, fotos em AVIF/WebP em 9 larguras.
- **AVIF**: o pacote tem as fotos em AVIF e em WebP. Navegadores sem AVIF (iOS anterior ao 16) recebem o WebP pelo `<picture>`. Isso foi testado só no Chromium, que lê AVIF.
- **Leitor de tela real** (NVDA/VoiceOver): não testado; verificados papéis, rótulos, `aria-live` e foco via automação.
- **WhatsApp**: verificado o link gerado e o texto; a abertura no app e a chegada da mensagem não foram testadas.
- **Modo "lite"** (aparelhos modestos / economia de dados): lógica implementada em `lib/motion-env.ts`, não exercitada por teste automatizado.
- **Pacote de publicação**: gerado sem domínio (nenhum foi inventado). Sem `NEXT_PUBLIC_SITE_URL`, não há canonical, `og:image` absoluta nem URLs no sitemap. Regerar com o domínio antes de publicar. A exportação foi testada num servidor local que imita uma hospedagem, não numa hospedagem real; os cabeçalhos de `.htaccess` dependem do Apache da hospedagem aceitar `mod_headers`.
- **Sem JavaScript**: resolvido na V8. A página inteira aparece (as seções são colocadas no lugar na geração). Ficam sem efeito apenas os recursos que dependem de script: comanda, galeria ampliada, menu do celular e animações.
- **Campo de data**: o formato exibido (dd/mm/aaaa ou mm/dd/yyyy) segue o idioma do navegador do visitante; o valor enviado é sempre convertido para "dia da semana, dd/mm/aaaa". Testado só no Chromium.
