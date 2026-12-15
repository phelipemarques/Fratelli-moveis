# Pendências — o que falta pedir à Barbearia Bonellos

Status do site: **prévia pronta — ainda não pronto para publicar.**

Fotos pedidas na V4 e ainda não recebidas: resultado de prótese capilar, barbeiro trabalhando, recepção e mãos do barbeiro durante o corte (lista completa em "Ainda faltam"). Nenhuma foi substituída por imagem inventada.
Os dados ficam todos em um único arquivo: `data/bonellos.ts`.

## 🔴 Bloqueiam a publicação

| # | O que | Formato | Onde entra |
|---|---|---|---|
| 1 | **Fotografias reais da Bonellos.** Os 8 retratos recebidos são **ilustrações geradas por IA**. No site eles aparecem só como "Inspirações de corte e barba", com o selo "Imagem ilustrativa" e um aviso na galeria. Para mostrar trabalhos da casa, é preciso enviar fotos reais com autorização de uso de imagem (lista abaixo). | JPG ou PNG, mínimo 1600 px no lado maior, sem marca-d'água | `public/images/...` + campo `src` em `data/bonellos.ts` (remover `illustrative: true` quando a foto for real) |
| 2 | **Domínio final do site** (modelo em `.env.example`; o build avisa quando falta) — sem ele o site não emite canonical, `og:url`, `og:image` absoluta, `twitter:image`, sitemap com URLs nem `url`/`image` no Schema.org. **Nenhum domínio foi inventado.** | ex.: `https://www.barbeariabonellos.com.br` | variável `NEXT_PUBLIC_SITE_URL` no ambiente de deploy, ou antes de `npm run export` (pacote estático para hospedagem comum). O `barbearia-bonellos-publicacao.zip` desta entrega foi gerado **sem domínio**: serve para conferência, não para ir ao ar |
| 3 | **Confirmar o WhatsApp de agendamento.** O site usa (45) 98809-1053, telefone da ficha do Google e o mesmo número divulgado com ícone de WhatsApp nos posts. Confirmar que ele recebe agendamentos. | Sim/Não ou outro número | `business.phone` |
| 4 | **Logotipo oficial em vetor.** O site usa uma recriação vetorial feita a partir do avatar do Instagram. | SVG, AI ou PDF vetorial | `components/brand/Logo.tsx` |
| 4b | **Confirmar o endereço.** O site usa R. Manoel Ribas, 3081 (ficha do Google). Um cadastro de CNPJ consultado em 06/12/2026 lista a filial de Cascavel da Barbearia Bonellos LTDA na Rua Recife, 1316 - Centro (cadastros desse tipo podem estar desatualizados). O site não foi alterado | Endereço atual | `business.address` |

## 🟡 Recomendado antes de publicar

| # | O que | Situação atual no site |
|---|---|---|
| 5 | **Link do agendamento on-line** (AppBarber ou outro sistema usado pela casa). A busca de 06/12/2026 encontrou uma página "Barbearia Bonellos Cascavel" no AppBarber (`sites.appbarber.com.br/barbeariabonell-fo4l`), que não abriu a partir deste ambiente. Confirmar se é da casa antes de usar | Sem link, a comanda é finalizada pelo WhatsApp. Basta preencher `business.booking.onlineUrl` e `onlineProvider` para aparecer o botão "Agendar on-line". A integração via API (disponibilidade em tempo real) só é possível com documentação e credenciais oficiais do sistema; o ponto de extensão é `lib/booking/channels.ts`, e as credenciais nunca devem ir para o navegador. |
| 6 | **Horário completo da semana** | Só o sábado ("fecha às 16h") está confirmado. O Schema.org só publica dias com abertura **e** fechamento; hoje nenhum dia entra. Preencher `business.hoursSpec` e `business.hours`. |
| 7 | **Preços e durações** dos serviços | Exibido "Valor sob consulta"; a comanda informa "Valores confirmados pela barbearia". Ao preencher `price`/`durationMin`, a comanda passa a somar total e tempo. |
| 8 | **Lista final de serviços** | 4 serviços confirmados por posts: Corte, Barba (toalha quente), Consultoria de imagem e Prótese capilar. Confirmar nomes e se há outros. |
| 9 | **Equipe**: nome, especialidade e retrato de cada profissional | Sem nomes confirmados, a seção Equipe não aparece. Na comanda, o campo "Profissional de preferência" é texto livre e opcional (em branco = sem preferência). Com `team` preenchido, vira escolha entre os nomes. |
| 10 | **Seleção de barbeiros** | Página `/trabalhe-conosco` (link no rodapé) com requisitos e envio de portfólio pelo WhatsApp. **Benefícios e remuneração não aparecem** até a casa validar (`recruitment.offeringConfirmed`). Trocar `recruitment.active` para `false` quando encerrar. |
| 11 | **Avaliação do Google** (4,9 / 174 avaliações, consultadas em 05/12/2026). Em 06/12/2026 não foi possível reconferir daqui: a busca na web não retornou a ficha do Google Maps. Conferir na ficha e atualizar `business.google` | A nota só aparece por até 120 dias após `business.google.checkedAt`. Depois disso o site mostra apenas o link "Ler avaliações no Google". Atualizar nota, total e data periodicamente. |
| 12a | **Estrutura e treinamento da equipe** | "Estrutura de alto padrão" e "Treinamentos contínuos" vieram do post de vagas (benefício anunciado a candidatos). Saíram do site até a casa confirmar: `differentials[].confirmed` em `data/bonellos.ts`. |
| 12b | **Imagem de compartilhamento com foto real** | A atual (`public/images/social/og-bonellos.jpg`) usa logo, tipografia e a ilustração da cadeira. Com uma foto autorizada do salão, refazer em 1200×630. |
| 12c | ~~Abertura do hero × velocidade no celular~~ **Resolvido na V4** | Abaixo de 1024 px o texto do hero aparece na primeira pintura (LCP de laboratório 0,9 s); a palavra, a cadeira e a luz entram com animação CSS. A intro do símbolo continua no desktop. |
| 12d | **Nome oficial: "Bonellos Barber Club"?** | O pedido da V4 usa "Bonellos Barber Club", mas a ficha do Google e o Instagram usam "Barbearia Bonellos". O site continua com o nome verificado. Se o nome mudou, confirmar e enviar o logotipo correspondente: troca em `business.name` (`data/bonellos.ts`). |
| 12 | **Recorte da cadeira real** (PNG com fundo transparente, altura ≥ 1800 px) | O hero usa uma ilustração vetorial da cadeira. Preencher `heroMedia.chairCutout`. |

## ⚪ Propostas minhas, sujeitas a aprovação

- Textos institucionais (Experiência, Diferencial, Linha do tempo), escritos a partir da bio, das legendas e do post de vagas. Não afirmam prêmios, anos de casa nem números.
- As 4 etapas da linha do tempo (Atendimento, Técnica, Personalização, Resultado) descrevem a experiência do cliente.
- Paleta, tipografia e animações (ver `docs/IDENTIDADE.md`).

## 📷 Fotografias

### Recebidas — ilustrações por IA (`public/images/gallery/`)

| Arquivo | Onde aparece |
|---|---|
| `01-degrade-com-barba.webp` | Serviço Corte · Galeria |
| `02-corte-texturizado-barba.webp` | Seção Experiência · Galeria |
| `03-cabelo-ondulado-barba.webp` | Galeria |
| `04-corte-classico-barba.webp` | Serviço Barba · Galeria |
| `06-corte-com-barba-grisalha.webp` | Linha do tempo 04 · Galeria |
| `07-cabelo-cacheado-barba.webp` | Linha do tempo 03 · Galeria |
| `08-corte-com-oculos-barba.webp` | Serviço Consultoria de imagem · Galeria |

O arquivo `05-transformacao-antes-depois` foi **retirado do site**: um "antes e depois" gerado por IA seria uma promessa falsa de resultado.

### Ainda faltam (fotos reais)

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

Enquanto faltarem, esses espaços aparecem como blocos escuros decorativos (ripas, brilho dourado e ícone do serviço), sem texto técnico. A identificação de cada foto faltante fica no atributo `data-missing-asset` e, só no modo de desenvolvimento, numa etiqueta "DEV · falta foto". As fotos do espaço já estão descritas em `galleryPending`: ao chegar, preencha `src` e mova o item para `gallery`.
