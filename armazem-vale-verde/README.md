# Armazém Vale Verde Padaria — site

Prévia do site da Armazém Vale Verde Padaria, no Parque Verde, em Cascavel-PR.
Uma página só, contada em cenas que se transformam com a rolagem.

> **Status: prévia pronta, não publicar ainda.** A página está com `noindex` e
> há dados a confirmar com a padaria (horário e número do endereço divergem
> entre a ficha pública e o Instagram). Lista completa em
> [`PENDENCIAS.md`](PENDENCIAS.md). O que foi testado está em [`QA.md`](QA.md).

## Como rodar

Site estático: HTML, CSS e JavaScript, sem etapa de build e sem depender de
rede externa. Fontes e bibliotecas estão dentro da pasta.

```bash
cd armazem-vale-verde
python3 -m http.server 8137
# abra http://127.0.0.1:8137
```

Para só olhar, sem servidor: abra **`armazem-vale-verde-visualizacao.html`**
(arquivo único, ~2 MB, com tudo embutido). Depois de qualquer mudança, gere de
novo com `python3 tools/build-single-file.py`.

## As cenas

| # | Cena | Referência no vídeo | O que acontece na rolagem |
| --- | --- | --- | --- |
| 1 | **Um bom dia começa com sabor** | abertura "ORDER COFFEE" | a frase sobe por máscara; o pão entra pelo arco; dois doces flutuam em planos diferentes. Rolando, as linhas da frase se afastam e o pão vai para o centro |
| 2 | **Feito com cuidado** | grãos caindo no moedor | o verde nasce do pão e cobre a tela; farinha cai sobre o arco (canvas); o pão fica e o texto troca três vezes |
| 3 | **Padaria. Mercearia. Conveniência.** | — | três planos em velocidades diferentes: título, vídeo da fachada, selo tipográfico que gira |
| 4 | **A diferença está nos detalhes** | "PRECISION BURRS", peças que se afastam | a foto do mil-folhas chega em 5 camadas separadas e se encaixa; o título entra pelas laterais; as notas aparecem depois |
| 5 | **Quentinho. Do jeito que você gosta.** | "SLOW POUR" | o pão sobe dentro de um arco, mais devagar que o texto |
| 6 | **Cada pedaço conta** | "EVERY DROP" | o arco abre até a tela inteira; o texto fica parado enquanto três closes trocam por baixo |
| 7 | **Qual vai ser o seu favorito?** | "PICK YOUR", cartões horizontais | no desktop, a faixa de cartões anda na horizontal com a rolagem vertical; no celular, arrasta com o dedo |
| 8 | **Diferenciais** | — | uma palavra acende por vez, a foto do arco troca junto |
| 9 | **Parque Verde, Cascavel.** | — | endereço, horário, telefone, mapa e WhatsApp |
| 10 | **Fale com a gente** + rodapé | — | chamada final |

## Estrutura

```
index.html                  a página (SEO, Open Graph, dados estruturados Bakery)
assets/css/main.css         tokens, base, componentes, cenas, movimento — nessa ordem
assets/js/main.js           o código do site (comentado por cena)
assets/js/gsap.min.js       GSAP 3.15 (licença padrão sem custo da GSAP)
assets/js/ScrollTrigger.min.js  plugin de rolagem do GSAP
assets/js/lenis.min.js      rolagem suave no desktop (MIT)
assets/fonts/               Big Shoulders Display, Ibarra Real Nova, Schibsted Grotesk (SIL OFL)
assets/images/              AVIF + WebP + JPG de reserva, em duas larguras
assets/video/               café e fachada, MP4 em laço (92 KB e 230 KB)
tools/extract-from-recording.py   tira fotos e vídeos da gravação do Instagram
tools/prepare-assets.py           gera as versões otimizadas a partir de tools/source/
tools/source/               os recortes originais (PNG) e os trechos de vídeo
docs/capturas/              capturas de tela da prévia
```

## Onde editar o quê

| Quero mudar | Onde |
| --- | --- |
| Cores, tamanhos de texto, espaçamentos | bloco `1. TOKENS` no topo de `main.css` |
| Textos, ordem das seções | `index.html` |
| Duração e ritmo de cada cena | `main.js`, função da cena (`buildStage`, `buildDetail`, `buildCinema`...) |
| Quantidade de farinha | `main.js`, `Flour.prototype.resize` (`rate` e `max`) |
| Número do WhatsApp | `index.html`, todos os links `wa.me/5545998088050` |
| Mensagem que abre no WhatsApp | parâmetro `text=` de cada link `wa.me` |
| Horário e endereço | `index.html` em três lugares: seção Localização, rodapé e o JSON-LD no `<head>` |

### Espaços de foto (trocar sem mexer no HTML)

Hero, círculo do hero, cena Quentinho, camadas dos Detalhes, cartão Pães,
cartão Armazém e o diferencial Aconchego usam arquivos `s-<espaço>-sm/lg`.
Cada espaço tem uma lista de fontes em `tools/prepare-assets.py` (`SLOTS`):
vale a primeira que existir em `tools/source/`. Salvar a foto nova com o nome
da lista (por exemplo `ia-pao-cesta.jpg` ou uma foto real com esse nome) e
rodar `python3 tools/prepare-assets.py` troca o site inteiro. Detalhes em
`AUDITORIA-IMAGENS.md`.

### Imagens HD (super-resolução)

As fotos de origem são pequenas (recortes de tela de ~866 px) e o vídeo da
fachada tinha 822x489. Em 28/11/2026 todas foram ampliadas 4x com IA
(`tools/superres.py`, modelo Real-ESRGAN "high-fidelity-4x" do projeto
Upscayl) e guardadas em `tools/source/hd/`, no máximo 2400 px. O
`prepare-assets.py` usa a versão HD quando ela existe. O vídeo da fachada
sai em 1920x1080, com os quadros intermediários da câmera lenta
interpolados. É uma ampliação, não uma foto nova: a nitidez melhora, mas
detalhe que a foto não tinha não aparece. Com os originais da padaria em
alta, apague o arquivo correspondente em `tools/source/hd/`.

### Trocar uma foto pela original

1. Coloque a foto em alta em `tools/source/` com o mesmo nome (`pao.png`,
   `tortinha.png`...), convertida para PNG.
2. Em `tools/prepare-assets.py`, apague a chave `"up"` dessa foto e, se quiser,
   aumente as larguras (por exemplo `[640, 1200, 1800]`).
3. Rode `python3 tools/prepare-assets.py` e atualize os `srcset` no `index.html`
   se as larguras mudaram.

## Decisões técnicas

- **HTML, CSS e JS puros.** Uma página institucional sem estado nem dados
  dinâmicos. React/Framer Motion acrescentariam build e peso sem resolver nada
  que o GSAP já não resolva; por isso o Framer Motion do briefing não foi usado.
- **GSAP + ScrollTrigger** em todas as cenas ligadas à rolagem: `scrub`, `pin`,
  `containerAnimation` na faixa horizontal e `gsap.matchMedia()` para ter uma
  versão própria de cada cena no celular.
- **Canvas para a farinha.** Um único laço, no mesmo relógio do GSAP, que só
  roda enquanto a cena está fixada e a aba está visível. Densidade e resolução
  menores no celular.
- **O estado final é o padrão.** Os estados iniciais das animações só existem
  com `html.motion`. Sem JavaScript, com `prefers-reduced-motion` ou com o botão
  "Reduzir animações" do rodapé, a página aparece inteira e estática, e os
  vídeos ficam no primeiro quadro.
- **Fontes e bibliotecas locais.** Nenhuma requisição a terceiros ao abrir a
  página; o IP do visitante não vai para outro domínio.

## Publicar

Ainda não autorizado. Quando as pendências forem resolvidas:

1. Apague `<meta name="robots" content="noindex, nofollow">` no `index.html`.
2. Troque o `og:image` e o `image` do JSON-LD pelo endereço absoluto
   (`https://SEU-DOMINIO/assets/images/og-cover.jpg`) e acrescente `canonical`
   e `og:url` — os lugares estão marcados com `PRODUÇÃO:` no arquivo.
3. Suba a pasta `armazem-vale-verde/` inteira (sem `tools/` e `docs/`, se
   quiser) em qualquer hospedagem estática: Netlify, Vercel, Cloudflare Pages.
