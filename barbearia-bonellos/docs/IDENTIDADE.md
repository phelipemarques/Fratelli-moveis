# Guia de identidade visual — Barbearia Bonellos

Extraído do material de referência (perfil @barbearia_bonelloscascavel e ficha do Google Maps, consultados em 05/12/2026). Serve para manter o site coerente com a marca e orientar futuras peças.

## 1. Marca

| Elemento | Observado no material | Aplicação no site |
|---|---|---|
| Símbolo | "B" angular, com chanfros nos cantos e entalhe diagonal no bojo inferior; dourado metálico | `components/brand/Logo.tsx` → `Monogram` (recriação vetorial **provisória**) |
| Letreiro | "BARBEARIA" espaçado sobre "BONELLOS" em sans geométrica larga | `Wordmark` desenhado em traço único |
| Assinatura | "Especialista em imagem masculina" (logotipo, painel interno, fachada) | Frase institucional do hero, rodapé e SEO |
| Posicionamento | Bio: "A Barbearia Referência em Imagem Masculina! Exclusividade, conforto e estilo." | Texto da seção Experiência e meta description |

> O logotipo oficial em vetor (SVG/AI/PDF) deve substituir a recriação — ver `PENDENCIAS.md`.

## 2. Paleta

Ajustada a partir do logotipo (dourado mais quente que o sugerido no briefing) e do ambiente físico.

| Token | Hex | Papel | Origem |
|---|---|---|---|
| `ink` | `#090806` | Fundo principal (preto quente) | Fundo do logotipo |
| `ink-2` / `ink-3` | `#11100D` / `#1A1713` | Superfícies e faixas | — |
| `slate` | `#111716` | Fundo da seção Diferencial | Parede escura "Especialista em imagem masculina" |
| `gold` | `#C89B4A` | Acabamento: botões, ícones, linhas finas | Dourado do logotipo |
| `gold-light` | `#E6C47C` | Destaques de texto e estados de hover | Brilho do dourado metálico |
| `gold-deep` | `#8D6526` | Sombra do degradê metálico (só no logotipo) | Logotipo |
| `bone` | `#F1ECE2` | Texto principal e tipografia gigante | — |
| `bone-dim` / `mute` | `#BDB5A8` / `#8F877B` | Texto secundário / terciário | — |
| `walnut` | `#4A3321` | Madeira (braços da cadeira, textura ripada) | Painéis ripados e braços das cadeiras |
| `paper` / `paper-ink` | `#EDE6D8` / `#1C1814` | A comanda em papel | — |

Regras: dourado ≤ 10% do peso visual; nada de neon, azul elétrico, roxo ou laranja como cor principal (as paredes âmbar do salão aparecem só como **luz quente** difusa, nunca como cor chapada).

Contraste (WCAG, calculado): `bone` sobre `ink` 17:1 · `bone-dim` 9,9:1 · `mute` 5,6:1 · `gold` 7,9:1 · `gold-light` 12:1 · `ink` sobre `gold` (botão) 7,9:1 · `paper-ink` sobre `paper` 14,2:1 · texto secundário da comanda (`paper-ink` 75%) ≥ 7:1.

## 3. Tipografia (2 famílias, SIL OFL, auto-hospedadas)

- **Big Shoulders Display** (900/800) — títulos gigantes em caixa alta. Condensada e vertical como letreiro, ecoa o ritmo dos painéis ripados.
- **Schibsted Grotesk** (400–700) — textos, formulários e navegação. Grotesca editorial, legível em tamanho pequeno.

Escala: títulos fluidos com `clamp()` (até 24,5vw no hero); corpo 15–18px; entrelinha 1,65 (texto claro sobre escuro).

## 4. Elementos gráficos

- **Textura ripada**: linhas verticais finas (`.slats`) — painéis de madeira do salão.
- **Losango dourado**: separador da faixa de identidade — ícone de diamante usado nas peças da marca.
- **Couro capitonê**: padrão de losangos com botões na ilustração da cadeira — cadeiras e sofás reais.
- **Luz quente**: brilho radial âmbar atrás do elemento central — iluminação do salão.
- **Linhas finas** (1px) para divisões; nenhuma borda lateral grossa.

## 5. Movimento (arquétipo "premium")

- Curva assinatura `expo.out`; revelações de texto `power4.out`; nada de bounce/elastic (exceto o pino do mapa).
- Durações: 0,35s (UI) · 0,7s (padrão) · 1,15s+ (revelações).
- Entrada padrão: máscara + subida. Imagens: `clip-path`. Scroll: parallax leve e uma única sequência fixada (linha do tempo).
- Tokens em `animations/tokens.ts`.

## 6. Fotografia (diretriz para os arquivos que faltam)

Luz quente e baixa, fundo escuro, couro preto e madeira visíveis, enquadramentos fechados em detalhes (nuca, barba, mãos com tesoura). Evitar fundos claros e luz fria de celular. Proporções no site: 4:5 (serviços, editorial, linha do tempo), 3:4 (diferencial, retratos), 16:10 e 1:1 (galeria).
