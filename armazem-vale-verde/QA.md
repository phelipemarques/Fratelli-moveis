# QA — Armazém Vale Verde Padaria

Data: 26/11/2026. Ferramenta: Chromium (Playwright) em modo headless, servidor
local `python3 -m http.server`. Capturas em `docs/capturas/`.

## O que foi testado, e como

| Item | Como | Resultado |
| --- | --- | --- |
| Console | rolagem completa, 31 posições, em 1440×900, 1024×768, 768×1024, 390×844, 320×568 | sem erros nem avisos do site |
| Rolagem horizontal | `scrollWidth − innerWidth` em cada posição de cada tamanho | 0 em todos |
| Títulos cabem na linha | script que mede cada linha de título (quebra ou corte) em 7 tamanhos, de 320 a 1920 | todas cabem (ver "Problemas corrigidos") |
| Hero sem colisão | distância entre a última linha do título e o subtítulo em 1920×1080, 1440×900, 1280×720, 768×1024, 390×844, 320×568 | sem sobreposição |
| Cenas fixadas | capturas sequenciais em desktop e celular, conferidas quadro a quadro | as 5 cenas fixadas (início, detalhes, cinema, produtos, diferenciais) entram, transformam e saem nos dois sentidos |
| Farinha | captura da cena 2 em 1440 e 390 | o fio cai sobre o arco e some atrás dele; poeira lenta no fundo; para fora da cena |
| Vídeos | `readyState` e `paused` depois de rolar até eles | carregam só perto da tela, tocam visíveis, pausam fora |
| Movimento reduzido | `reducedMotion: 'reduce'` em 1440 e 390 | página estática completa, nenhum elemento com opacidade 0, vídeos no pôster, sem erros |
| Sem JavaScript | não testado separadamente — o caminho é o mesmo do movimento reduzido (sem a classe `motion`, o CSS é o estado final) | — |
| Menu do celular | clique no botão, foco, clique em "Localização" | abre, foco vai para "Início", rola até a seção e fecha; Esc fecha |
| Teclado | Tab inicial; foco em cartão fora da tela na faixa horizontal | primeiro Tab é "Pular para o conteúdo"; focar o 6º cartão rola a faixa até ele |
| Âncoras | todos os `href="#..."` | 0 âncoras sem destino |
| Links externos | conferência do destino | WhatsApp `wa.me/5545998088050` (com mensagem por contexto), `tel:`, Google Maps (busca por nome + endereço), Instagram |
| Peso e desempenho | primeira carga, CDP | desktop: 674 KB, LCP 0,3 s, CLS 0. Celular com rede lenta simulada (1,6 Mbps, 150 ms): 568 KB, LCP 3,3 s, CLS 0,01 |
| Contraste | razão WCAG calculada para cada par de cores usado em texto | verde-floresta/creme 10,6; trigo/floresta 7,1; verde-folha só em título grande (4,3); texto pequeno sobre verde usa #B8C29A (6,5) |

## Problemas encontrados e corrigidos

1. Erro de JS: uma lista de nós passada como seletor (`prepLines`). Corrigido.
2. Notas do mil-folhas saíam da tela em 1440 (86 px de rolagem horizontal).
   Viraram etiquetas sobre a própria foto.
3. Acentos e cedilha cortados pela máscara das linhas ("CONVENIENCIA", "VOCE").
   A máscara ganhou folga em cima e embaixo; o deslocamento escondido passou
   de 105% para 150%, o que também acabou com pedacinhos de acento visíveis
   antes da entrada.
4. Hero: o arco escondia parte do título e o subtítulo encostava em "SABOR." em
   telas baixas (1280×720). O subtítulo passou a fazer parte do fluxo e o
   título ganhou teto pela altura da tela.
5. "PÃO QUENTINHO" e "SER O SEU" quebravam dentro da máscara em algumas
   larguras. Tamanhos recalculados e linhas sem quebra.
6. Vitrine no desktop: cartões passavam por cima do título. A coluna do título
   ganhou fundo e fica na frente.
7. Cena "Quentinho": o vídeo do café aparecia muito ampliado dentro do arco.
   Agora ele é reduzido para caber no arco e cresce junto com a abertura.
8. Cena "Quentinho" no celular: um trecho de tela verde vazia antes de fixar.
   A frase passou a entrar quando a seção chega, antes do pino.
9. Botão do WhatsApp no menu do celular com texto fora da pílula. Corrigido.
10. Pré-carregamento da imagem do hero pedia o arquivo errado no celular.
    Agora usa `imagesrcset` igual ao `<picture>`.

## Avaliação (não é medida)

- O vídeo de referência foi seguido em estrutura: produto protagonista com
  texto gigante atrás, partículas caindo sobre o produto, peças que se
  separam e se encaixam, macro em tela cheia com texto fixo, faixa
  horizontal de produtos. Nada do layout ou dos textos da referência foi
  copiado.
- O ponto fraco visível é a resolução das fotos (recortes de tela). Em telas
  grandes, o pão do hero e os closes em tela cheia ficam macios. Não é
  defeito de código; resolve com os originais (PENDENCIAS.md, item 4).

## Não verificado

- **Safari e Firefox, e celulares reais.** Só Chromium foi usado. Pontos a
  olhar no Safari do iPhone: `clip-path` animado na cena do café, vídeo com
  `playsinline`, barra de endereço mudando a altura (`ignoreMobileResize`
  ligado no ScrollTrigger).
- **Leitor de tela** (NVDA, VoiceOver). A estrutura de títulos e rótulos foi
  revisada no código, não com o leitor.
- **Lighthouse oficial.** Os números acima são medições próprias com o
  Chromium, não a nota do Lighthouse.
- **Domínio e hospedagem.** Não publicado.

## Skills consultadas neste projeto

`cinematic-scroll` (roteiro de cenas, pin/scrub, versão própria para celular,
checagens de aceite), `site-cliente` (diagnóstico do briefing, separação entre
confirmado/proposto/ausente, este QA e as pendências), `frontend-design` e
`impeccable` (direção visual, escolha de fontes fora da lista de reflexo,
contraste, anti-padrões), `motion-design` (personalidade de movimento,
camadas primária/secundária/ambiente, curvas e durações).

## Rodada 2 — direção de arte das fotos (26/11/2026)

| Item | Como | Resultado |
| --- | --- | --- |
| Antes e depois | capturas das mesmas posições de rolagem em 1440×900 e 390×844 | `docs/antes-depois/` |
| Linhas de título | script em 8 tamanhos (320 a 1920, incluindo 360×800) | nenhuma quebra ou corte (o único aviso é o estado escondido antes da entrada, fora da máscara) |
| Rolagem horizontal e console | rolagem completa em 1440×900 e 360×800 | 0 px e sem erros |
| Cenas | hero, círculo, selo, camadas, arco do pão, Cada pedaço, faixa de produtos, diferenciais | animações preservadas; nenhuma removida |
| Problemas corrigidos | selo cobrindo a legenda da fachada no celular; letreiro cortado pelo parallax na Localização | corrigidos e reconferidos |
| Não verificado | as imagens geradas no site | não puderam ser baixadas nesta rede (ver AUDITORIA-IMAGENS.md) |

## Rodada 4 — refinamento profissional (28/11/2026)

| Item | Como | Resultado |
| --- | --- | --- |
| Antes e depois | mesmas posições de rolagem, 1440×900 e 390×844 | `docs/antes-depois/rodada-4-*.jpg` |
| Tamanhos | capturas em 1440×900, 1280×720, 1024×768, 768×1024, 390×844, 360×800 | conferidas uma a uma |
| Linhas de título | script em 8 tamanhos (320 a 1920) | nenhuma quebra ou corte |
| Rolagem horizontal e console | rolagem completa em 1280, 768, 390 e 360 | 0 px; sem erros (o único aviso é o ERR_ABORTED normal do vídeo ao trocar para requisição parcial) |
| Cena "Cada pedaço conta" | opacidade de cada close medida de 35% a 95% do trecho fixo | esfiha → tortinha → pão de mel, na ordem e sem sobreposição |
| Arquivo único | aberto por file:// em 1440 e 390 | 2,9 MB, sem requisição externa, 0 imagens quebradas, dois vídeos carregando |
| og:image | o build agora falha se o arquivo não existir | `assets/images/og-cover.jpg` existe |
| Corrigido nesta rodada | arco do hero cobrindo o título (desktop, tablet e celular); selo sobre o texto da Nossa história; "GOSTA." encostando na frase em 1280×720; cartões de tamanhos diferentes | reconferido em captura |

## Rodada 5 — refinamento visual avançado (28/11/2026)

Mudanças verificadas em captura (1440×900 e 390×844; checagens em 1280×720, 768×1024 e 360×800):
botões com preenchimento que entra da esquerda; etiqueta no WhatsApp flutuante; menu do celular com entrada em cascata; cartões com sombra, elevação, véu e sublinhado que cresce no hover, e ritmo alternado na faixa do desktop; contorno do arco no hero; diferenciais com crossfade (a nova sobe e cresce, a anterior recua); mil-folhas com profundidade por camada e notas só depois do encaixe; arco maior na cena Quentinho e deriva lenta em cada close; saída da Nossa história com o vídeo crescendo; ScrollTrigger recalcula quando uma imagem ou vídeo termina de carregar, só com a rolagem parada.

## Rodada 6 — HD (28/11/2026)

| Item | Resultado |
| --- | --- |
| Arquivos HD servidos | em 1440@2x e 390@3x o navegador baixa as versões grandes (1200–1920 px); 0 imagens quebradas, 0 respostas de erro, sem erros de console |
| Vídeo da fachada | 1920x1080, 1,6 MB (antes 820x486, 230 KB); carrega só perto da seção |
| Peso inicial | desktop 1,1 MB (antes 674 KB); celular em rede lenta simulada 651 KB, LCP 3,6 s (antes 568 KB, 3,3 s) |
| Arquivo único | 5,6 MB (antes 2,9 MB), sem requisição externa, abre por file:// |
| Layout | sem rolagem horizontal; capturas em 1440, 1280, 768 e 360 conferidas |
