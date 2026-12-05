# Pendências — o que falta pedir à Barbearia Bonellos

Status do site: **prévia pronta — ainda não pronto para publicar.**
Todos os dados abaixo são editados em um único arquivo: `data/bonellos.ts`.

## 🔴 Bloqueiam a publicação

| # | O que | Formato | Onde entra |
|---|---|---|---|
| 1 | **Fotos do espaço e do processo** (lista abaixo — os 8 retratos já recebidos não cobrem recepção, salão, fachada, mãos do barbeiro nem prótese) | JPG ou PNG, mínimo 1600px no lado maior, sem marca d'água | `public/images/...` + campo `src` em `data/bonellos.ts` |
| 1b | **Origem e autorização dos 8 retratos recebidos** (`public/images/trabalhos/`). Confirmar: são clientes reais fotografados na Bonellos? Há autorização de uso de imagem de cada um? O "antes e depois" é do mesmo cliente, sem retoque? Se alguma foto for gerada por IA ou banco de imagens, ela **não** pode ir ao ar como trabalho da casa — principalmente o antes e depois. | Sim/Não por foto | `gallery` e demais campos `src` em `data/bonellos.ts` |
| 2 | **Confirmar o WhatsApp de agendamento.** O site usa (45) 98809-1053, que é o telefone da ficha do Google e o mesmo número divulgado com ícone de WhatsApp nos posts. Precisa confirmar que esse número recebe agendamentos (e não só currículos). | Sim/Não ou outro número | `business.phone` |
| 3 | **Logotipo oficial em vetor.** O site usa uma recriação vetorial feita a partir do avatar do Instagram. | SVG, AI ou PDF vetorial | `components/brand/Logo.tsx` |
| 4 | **Domínio final do site** (para SEO, Open Graph e sitemap) | ex.: `https://barbeariabonellos.com.br` | variável `NEXT_PUBLIC_SITE_URL` no deploy |

## 🟡 Recomendado antes de publicar

| # | O que | Situação atual no site |
|---|---|---|
| 5 | **Link do agendamento on-line** (a ficha do Google tem o botão "Agendar on-line" — AppBarber, Trinks, Booksy…) | Sem link → finalização só pelo WhatsApp. Ao preencher `business.booking.onlineUrl`, o botão "Agendar on-line" aparece automaticamente na comanda. |
| 6 | **Horário completo da semana** | Só o sábado ("fecha às 16h") foi confirmado. Demais dias remetem ao Google/WhatsApp. |
| 7 | **Preços e durações** dos serviços | Exibido "Valor sob consulta"; nenhuma duração aparece. Ao preencher `price`/`durationMin`, a comanda passa a somar total e tempo. |
| 8 | **Lista final de serviços** | 4 serviços confirmados por posts: Corte, Barba (toalha quente), Consultoria de imagem, Prótese capilar. Confirmar nomes e se há outros (combo, sobrancelha, pigmentação etc.). |
| 9 | **Equipe**: nome, especialidade e retrato de cada profissional | Nenhum nome foi identificável → a seção mostra a seleção de barbeiros (post fixado). Ao preencher `team`, aparecem os cards e a escolha de profissional na comanda. |
| 10 | **Seleção de barbeiros ainda ativa?** | `recruitment.active = true`. Trocar para `false` quando encerrar. |
| 11 | **Recorte da cadeira real** (PNG com fundo transparente, ≥ 1800px de altura) para o hero | Ilustração vetorial da cadeira. Ao preencher `heroMedia.chairCutout`, a foto substitui a ilustração. |
| 12 | **Avaliação do Google** — nota 4,9 / 174 avaliações consultadas em 05/12/2026 | Atualizar `business.google` periodicamente. |

## ⚪ Propostas minhas, sujeitas a aprovação

- Textos institucionais das seções (Experiência, Diferencial, Linha do tempo) — escritos a partir da bio, legendas e do post de vagas; não afirmam prêmios, anos de casa nem números.
- As 4 etapas da linha do tempo (Atendimento, Técnica, Personalização, Resultado) descrevem a experiência do cliente, não a história da empresa.
- Paleta e tipografia (ver `docs/IDENTIDADE.md`).

## 📷 Fotografias

### Recebidas (05/12/2026 — `bonellos-8-portraits-individuais.zip`)

| Arquivo | Onde aparece |
|---|---|
| `images/trabalhos/01-degrade-com-barba.webp` | Serviço Corte · Galeria |
| `images/trabalhos/02-corte-texturizado-barba.webp` | Seção Experiência · Galeria |
| `images/trabalhos/03-cabelo-ondulado-barba.webp` | Galeria |
| `images/trabalhos/04-corte-classico-barba.webp` | Serviço Barba · Galeria |
| `images/trabalhos/05-transformacao-antes-depois.webp` | Galeria ("Antes e depois") |
| `images/trabalhos/06-corte-com-barba-grisalha.webp` | Linha do tempo 04 · Galeria |
| `images/trabalhos/07-cabelo-cacheado-barba.webp` | Linha do tempo 03 · Galeria |
| `images/trabalhos/08-corte-com-oculos-barba.webp` | Serviço Consultoria de imagem · Galeria |

### Ainda faltam (10 arquivos)

| Arquivo sugerido | Conteúdo | Proporção |
|---|---|---|
| `images/hero/cadeira.png` | Cadeira capitonê recortada, fundo transparente | livre (alta) |
| `images/servicos/protese.jpg` | Resultado de prótese capilar (com autorização) | 4:5 |
| `images/editorial/diferencial.jpg` | Barbeiro em ação na cadeira capitonê, painel ripado ao fundo | 3:4 |
| `images/etapas/01-atendimento.jpg` | Recepção com sofás capitonê e lustre | 4:5 |
| `images/etapas/02-tecnica.jpg` | Mãos do barbeiro em close durante o corte | 4:5 |
| `images/galeria/recepcao.jpg` | Recepção com sofás capitonê, lustre e balcão | 16:10 |
| `images/galeria/painel.jpg` | Painel escuro com o letreiro | 16:10 |
| `images/galeria/toalha.jpg` | Barba com toalha quente | 1:1 |
| `images/galeria/salao.jpg` | Salão com fileira de cadeiras e luz hexagonal | 3:4 |
| `images/galeria/fachada.jpg` | Fachada com letreiro iluminado | 16:10 |

As fotos do espaço já estão descritas em `galleryPending` (`data/bonellos.ts`): ao chegar, preencha `src` e mova o item para `gallery`. Enquanto faltarem, os espaços aparecem identificados como "Foto pendente" e não devem ir ao ar.
