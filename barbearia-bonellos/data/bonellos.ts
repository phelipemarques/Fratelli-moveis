/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  BARBEARIA BONELLOS — CONFIGURAÇÃO CENTRAL DO SITE
 * ─────────────────────────────────────────────────────────────────────────────
 *  Todo dado comercial do site sai DESTE arquivo. Para atualizar preço,
 *  horário, link de agendamento, equipe ou fotos, edite apenas aqui.
 *
 *  Regra do projeto: nada é inventado. Cada informação tem a fonte anotada.
 *  Campos com `null` ainda não foram confirmados pela barbearia — o site
 *  sabe esconder ou tratar cada um deles com honestidade.
 *
 *  Fontes usadas (consultadas em 05/12/2026):
 *   [IG]   instagram.com/barbearia_bonelloscascavel (perfil, bio e legendas)
 *   [MAPS] Google Maps — ficha "BARBEARIA BONELLOS/CASCAVEL"
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Media = {
  /** Caminho em /public (ex.: "/images/servicos/corte.jpg"). `null` = foto ainda não enviada. */
  src: string | null;
  /** Texto alternativo da foto real. */
  alt: string;
  /** Descrição do que deve ser fotografado / enviado (aparece no espaço provisório). */
  brief: string;
  /** Proporção usada no layout, ex.: "4/5". */
  ratio: string;
  /**
   * `true` para imagens ilustrativas (referência de estilo, geradas ou de banco):
   * o site exibe o selo "Imagem ilustrativa" e nunca as apresenta como trabalho
   * real da barbearia. Remova ao trocar por fotos originais autorizadas.
   */
  illustrative?: boolean;
};

export type Service = {
  id: string;
  name: string;
  /** Frase curta, exibida na faixa de serviços. */
  short: string;
  description: string;
  /** Preço em reais. `null` = não confirmado → o site exibe "valor sob consulta". */
  price: number | null;
  /** Duração em minutos. `null` = não confirmada → não é exibida. */
  durationMin: number | null;
  icon: "corte" | "barba" | "consultoria" | "protese";
  media: Media;
  /** De onde veio a confirmação do serviço. */
  source: string;
};

export type Professional = {
  id: string;
  name: string;
  specialty: string | null;
  media: Media;
};

// ─── Empresa ────────────────────────────────────────────────────────────────

export const business = {
  name: "Barbearia Bonellos",
  legalNameOnMaps: "BARBEARIA BONELLOS/CASCAVEL", // [MAPS]
  tagline: "Especialista em imagem masculina", // [IG] logotipo, painel interno e fachada
  bio: "A barbearia referência em imagem masculina. Exclusividade, conforto e estilo.", // [IG] bio
  /** Legenda real de post do ambiente. [IG] */
  ambienceCaption: "Detalhes pensados para o seu conforto. Ambiente exclusivo, atendimento personalizado.",

  address: {
    street: "R. Manoel Ribas, 3081", // [MAPS]
    reference: "Esquina com a Rua Recife", // [IG] post do curso de barbeiro (localização)
    district: "Vila Tolentino", // [MAPS]
    city: "Cascavel",
    state: "PR",
    zip: "85801-005", // [MAPS]
    plusCode: "2GXH+CR Vila Tolentino, Cascavel - PR", // [MAPS]
  },
  /** Coordenadas extraídas da URL da ficha no Google Maps. [MAPS] */
  geo: { lat: -24.951401, lng: -53.4704119 },

  /**
   * Telefone listado na ficha do Google Maps [MAPS]. O mesmo número aparece com
   * ícone de WhatsApp nos posts do Instagram [IG].
   * ⚠️ PENDENTE: a barbearia precisa confirmar que este é o canal de AGENDAMENTO.
   */
  phone: {
    display: "(45) 98809-1053",
    e164: "+5545988091053",
    whatsapp: "5545988091053",
  },

  instagram: {
    handle: "barbearia_bonelloscascavel",
    url: "https://www.instagram.com/barbearia_bonelloscascavel/",
  },

  maps: {
    /** Link oficial divulgado na bio do Instagram. [IG] */
    shareUrl: "https://maps.app.goo.gl/oPRQ62y9wvteqqfF9",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=Barbearia+Bonellos%2C+R.+Manoel+Ribas%2C+3081+-+Vila+Tolentino%2C+Cascavel+-+PR",
    embedUrl:
      "https://www.google.com/maps?q=Barbearia+Bonellos,+R.+Manoel+Ribas,+3081+-+Vila+Tolentino,+Cascavel+-+PR&z=16&output=embed",
  },

  /** Avaliação pública no Google, conforme exibida na ficha. [MAPS] */
  google: {
    rating: 4.9,
    count: 174,
    checkedAt: "2026-12-05",
    /** Trecho exibido pelo próprio Google como destaque da ficha. [MAPS] */
    highlight: "Melhor barbearia de Cascavel, excelente atendimento e serviços.",
  },

  /**
   * Horários. Só o sábado foi confirmado ("Aberto · Fecha 16:00" em 05/12/2026,
   * um sábado). Os demais dias ficam `null` até a barbearia informar.
   * ⚠️ PENDENTE: horário completo da semana.
   */
  hours: [
    { day: "Segunda", value: null },
    { day: "Terça", value: null },
    { day: "Quarta", value: null },
    { day: "Quinta", value: null },
    { day: "Sexta", value: null },
    { day: "Sábado", value: "Fecha às 16h" },
    { day: "Domingo", value: null },
  ] as { day: string; value: string | null }[],
  /**
   * Horários no formato do Schema.org (HH:MM). Só entram nos dados estruturados
   * os dias com abertura E fechamento confirmados — hoje, nenhum (do sábado só
   * se conhece o fechamento). Preencha quando a barbearia informar.
   */
  hoursSpec: [
    { dayOfWeek: "Monday", opens: null, closes: null },
    { dayOfWeek: "Tuesday", opens: null, closes: null },
    { dayOfWeek: "Wednesday", opens: null, closes: null },
    { dayOfWeek: "Thursday", opens: null, closes: null },
    { dayOfWeek: "Friday", opens: null, closes: null },
    { dayOfWeek: "Saturday", opens: null, closes: "16:00" },
    { dayOfWeek: "Sunday", opens: null, closes: null },
  ] as { dayOfWeek: string; opens: string | null; closes: string | null }[],

  booking: {
    /**
     * Link do agendamento on-line oficial (a ficha do Google mostra o botão
     * "Agendar on-line", mas o link de destino não aparece no material).
     * ⚠️ PENDENTE: informar a URL (AppBarber, Trinks, Booksy etc.).
     * Enquanto for `null`, a finalização acontece pelo WhatsApp.
     */
    onlineUrl: null as string | null,
    onlineProvider: null as string | null,
  },

  /** Domínio final do site (para SEO/Open Graph). ⚠️ PENDENTE. */
} as const;

// ─── Serviços ───────────────────────────────────────────────────────────────
// Serviços confirmados por publicações do próprio perfil [IG].
// Preço e duração NÃO foram divulgados → `null`.

export const services: Service[] = [
  {
    id: "corte",
    name: "Corte",
    short: "Desenho, acabamento e finalização.",
    description:
      "Corte masculino pensado para o seu formato de rosto e para a forma como você usa o cabelo no dia a dia.",
    price: null,
    durationMin: null,
    icon: "corte",
    media: {
      src: "/images/gallery/01-degrade-com-barba.webp",
      illustrative: true,
      alt: "Homem de perfil com degradê baixo e barba aparada",
      brief: "Corte finalizado, perfil ou três-quartos, fundo do salão desfocado",
      ratio: "4/5",
    },
    source: "[IG] diversos posts de corte; vaga de barbeiro pede 'conhecimento técnico em corte e barba'",
  },
  {
    id: "barba",
    name: "Barba",
    short: "Alinhamento com toalha quente.",
    description:
      "Barba desenhada e alinhada, com toalha quente para preparar a pele antes da navalha.",
    price: null,
    durationMin: null,
    icon: "barba",
    media: {
      src: "/images/gallery/04-corte-classico-barba.webp",
      illustrative: true,
      alt: "Homem de frente com corte clássico e barba cheia desenhada",
      brief: "Barba com toalha quente, cliente reclinado na cadeira capitonê",
      ratio: "4/5",
    },
    source: "[IG] posts de barba com toalha quente e 'antes e depois' de barba",
  },
  {
    id: "consultoria",
    name: "Consultoria de imagem",
    short: "Visual pensado a partir de quem você é.",
    description:
      "Uma conversa guiada sobre corte, barba e estilo para chegar a um visual coerente com a sua rotina e a sua imagem.",
    price: null,
    durationMin: null,
    icon: "consultoria",
    media: {
      src: "/images/gallery/08-corte-com-oculos-barba.webp",
      illustrative: true,
      alt: "Homem de óculos com corte curto nas laterais e barba alinhada",
      brief: "Momento de conversa da consultoria, profissional e cliente diante do espelho",
      ratio: "4/5",
    },
    source: "[IG] legenda 'consultoria de imagem' e hashtag #consultoriadeimagemeestilo",
  },
  {
    id: "protese",
    name: "Prótese capilar",
    short: "Aplicação feita na barbearia.",
    description:
      "Aplicação de prótese capilar feita na própria barbearia. Os detalhes do procedimento são combinados no atendimento.",
    price: null,
    durationMin: null,
    icon: "protese",
    media: {
      src: null,
      alt: "Aplicação de prótese capilar na Barbearia Bonellos",
      brief: "Resultado de prótese capilar (com autorização do cliente)",
      ratio: "4/5",
    },
    source: "[IG] legenda 'consultoria de imagem e aplicação de prótese capilar'",
  },
];

// ─── Equipe ─────────────────────────────────────────────────────────────────
// Nenhum nome de profissional foi identificado no material → lista vazia.
// Para adicionar, siga o exemplo comentado. Enquanto estiver vazia, o site
// mostra "Sem preferência" no agendamento e não exibe cards de equipe.
//
// {
//   id: "nome-sobrenome",
//   name: "Nome Sobrenome",
//   specialty: "Corte e barba",
//   media: { src: "/images/equipe/nome.jpg", alt: "Retrato de Nome", brief: "Retrato", ratio: "3/4" },
// },
export const team: Professional[] = [];

/**
 * Vaga divulgada pela barbearia (post fixado no Instagram em dez/2026). [IG]
 * Quando a seleção terminar, troque `active` para `false`.
 */
export const recruitment = {
  active: true,
  title: "Estamos selecionando barbeiros",
  lead: "Mais do que uma vaga: a oportunidade de construir uma carreira de sucesso na barbearia.",
  seeking: [
    "Comprometimento e responsabilidade",
    "Conhecimento técnico em corte e barba",
    "Boa comunicação e apresentação",
    "Vontade de aprender e evoluir",
  ],
  /**
   * Benefícios citados no post de vagas. Envolvem remuneração e promessas de
   * carreira: só aparecem no site depois que a barbearia confirmar que seguem
   * válidos (`offeringConfirmed: true`).
   */
  offeringConfirmed: false,
  offering: [
    "Estrutura de alto padrão",
    "Treinamentos contínuos",
    "Comissionamento progressivo",
    "Suporte de gestão",
    "Oportunidade real de crescimento",
  ],
  /** O próprio post orienta enviar currículo ou portfólio por este WhatsApp. [IG] */
  whatsapp: "5545988091053",
};

// ─── Fotografias do site ────────────────────────────────────────────────────
// `src: null` = foto ainda não recebida (o site mostra "Foto pendente").
// `brief` descreve qual foto deve entrar.
// /images/gallery/: retratos ILUSTRATIVOS gerados por IA (enviados em
// 05/12/2026, bonellos-8-portraits-individuais.zip). Não são clientes nem
// trabalhos da Bonellos: todos levam `illustrative: true`. O "antes e depois"
// foi retirado para não sugerir um resultado real. Ver PENDENCIAS.md.

export const heroMedia = {
  /** PNG com fundo transparente da cadeira real. Se `null`, usa a ilustração vetorial. */
  chairCutout: null as string | null,
};

export const editorialMedia: Record<string, Media> = {
  experiencia: {
    src: "/images/gallery/02-corte-texturizado-barba.webp",
    illustrative: true,
    alt: "Homem com corte texturizado e barba marcada, olhando para a câmera",
    brief: "Corte real em destaque — nuca ou degradê em close, luz quente",
    ratio: "4/5",
  },
  diferencial: {
    src: null,
    alt: "Barbeiro da Bonellos trabalhando em um cliente",
    brief: "Barbeiro em ação na cadeira capitonê, fundo com painel ripado",
    ratio: "3/4",
  },
};

export const timelineSteps = [
  {
    n: "01",
    title: "Atendimento",
    text: "Você chega, se acomoda e conversa com o barbeiro antes da primeira tesourada. É aqui que ele entende sua rotina e o que você quer transmitir.",
    media: {
      src: null,
      alt: "Recepção da Barbearia Bonellos",
      brief: "Recepção com sofás capitonê e lustre",
      ratio: "4/5",
    } as Media,
  },
  {
    n: "02",
    title: "Técnica",
    text: "Tesoura, máquina e navalha a serviço de um desenho pensado para o seu rosto. Na barba, a toalha quente prepara a pele.",
    media: {
      src: null,
      alt: "Barbeiro executando corte na Bonellos",
      brief: "Mãos do barbeiro em close durante o corte",
      ratio: "4/5",
    } as Media,
  },
  {
    n: "03",
    title: "Personalização",
    text: "Cada detalhe é ajustado ao seu estilo: o comprimento, o acabamento, o caimento da barba. Nada sai de um molde.",
    media: {
      src: "/images/gallery/07-cabelo-cacheado-barba.webp",
      illustrative: true,
      alt: "Homem de óculos com cabelo cacheado, laterais baixas e barba aparada",
      brief: "Ajuste fino de barba ou acabamento com navalha",
      ratio: "4/5",
    } as Media,
  },
  {
    n: "04",
    title: "Resultado",
    text: "Você se olha no espelho e reconhece a sua melhor versão. A imagem que você quer passar, pronta para a semana.",
    media: {
      src: "/images/gallery/06-corte-com-barba-grisalha.webp",
      illustrative: true,
      alt: "Homem grisalho de perfil com corte curto e barba cheia",
      brief: "Cliente finalizado, retrato com o painel 'Especialista em imagem masculina'",
      ratio: "4/5",
    } as Media,
  },
];

export const gallery: (Media & { id: string; caption: string; span: "tall" | "wide" | "square" })[] = [
  { id: "degrade", caption: "Degradê com barba", span: "tall", src: "/images/gallery/01-degrade-com-barba.webp", illustrative: true, alt: "Homem de perfil com degradê baixo e barba aparada", brief: "", ratio: "3/4" },
  { id: "texturizado", caption: "Texturizado com barba", span: "tall", src: "/images/gallery/02-corte-texturizado-barba.webp", illustrative: true, alt: "Homem com corte texturizado e barba marcada, olhando para a câmera", brief: "", ratio: "3/4" },
  { id: "ondulado", caption: "Ondulado com barba", span: "tall", src: "/images/gallery/03-cabelo-ondulado-barba.webp", illustrative: true, alt: "Homem em três-quartos com cabelo ondulado volumoso e barba curta", brief: "", ratio: "3/4" },
  { id: "classico", caption: "Clássico com barba cheia", span: "tall", src: "/images/gallery/04-corte-classico-barba.webp", illustrative: true, alt: "Homem de frente com corte clássico e barba cheia desenhada", brief: "", ratio: "3/4" },
  { id: "grisalho", caption: "Barba grisalha", span: "tall", src: "/images/gallery/06-corte-com-barba-grisalha.webp", illustrative: true, alt: "Homem grisalho de perfil com corte curto e barba cheia", brief: "", ratio: "3/4" },
  { id: "cacheado", caption: "Cacheado com barba", span: "tall", src: "/images/gallery/07-cabelo-cacheado-barba.webp", illustrative: true, alt: "Homem de óculos com cabelo cacheado, laterais baixas e barba aparada", brief: "", ratio: "3/4" },
  { id: "oculos", caption: "Curto com barba alinhada", span: "tall", src: "/images/gallery/08-corte-com-oculos-barba.webp", illustrative: true, alt: "Homem de óculos com corte curto nas laterais e barba alinhada", brief: "", ratio: "3/4" },
];

/**
 * Fotos do espaço ainda não recebidas. Quando chegarem, basta preencher `src`
 * e mover o item para `gallery` (o layout aceita "wide", "tall" e "square").
 */
export const galleryPending: (Media & { id: string; caption: string; span: "tall" | "wide" | "square" })[] = [
  { id: "recepcao", caption: "Recepção", span: "wide", src: null, alt: "Recepção com sofás capitonê e lustre", brief: "Recepção com sofás capitonê, lustre e balcão", ratio: "16/10" },
  { id: "cadeira", caption: "A cadeira", span: "tall", src: null, alt: "Cadeira de barbeiro capitonê", brief: "Cadeira de barbeiro capitonê diante do painel amadeirado", ratio: "3/4" },
  { id: "painel", caption: "Especialista em imagem masculina", span: "wide", src: null, alt: "Painel com a frase Especialista em imagem masculina", brief: "Painel escuro com o letreiro 'Especialista em imagem masculina'", ratio: "16/10" },
  { id: "toalha", caption: "Barba com toalha quente", span: "square", src: null, alt: "Cliente com toalha quente antes da barba", brief: "Cliente reclinado com toalha quente", ratio: "1/1" },
  { id: "salao", caption: "Salão", span: "tall", src: null, alt: "Salão com cadeiras e iluminação em hexágonos", brief: "Salão com fileira de cadeiras e teto de luz hexagonal", ratio: "3/4" },
  { id: "fachada", caption: "Fachada", span: "wide", src: null, alt: "Fachada da Barbearia Bonellos em Cascavel", brief: "Fachada com o letreiro iluminado ao entardecer", ratio: "16/10" },
];

/**
 * Diferenciais exibidos na seção "Ambiente exclusivo". Só aparecem os itens com
 * `confirmed: true`. Afirmações que vieram de material publicitário (ex.: o post
 * de vagas) ficam desligadas até a barbearia confirmar.
 */
export const differentials: { id: string; icon: "sofa" | "conversa" | "toalha" | "protese" | "estrutura" | "treinamento"; title: string; text: string; source: string; confirmed: boolean }[] = [
  { id: "ambiente", icon: "sofa", title: "Ambiente exclusivo", text: "Recepção com sofás capitonê, painéis em madeira ripada e luz quente.", source: "[IG] legenda 'Ambiente exclusivo, atendimento personalizado' + fotos/vídeo do salão", confirmed: true },
  { id: "conversa", icon: "conversa", title: "Atendimento personalizado", text: "O visual nasce de uma conversa com o seu barbeiro, não de um modelo pronto.", source: "[IG] mesma legenda; serviço de consultoria de imagem", confirmed: true },
  { id: "toalha", icon: "toalha", title: "Toalha quente na barba", text: "A toalha quente prepara a pele antes da navalha.", source: "[IG] posts de barba com toalha quente", confirmed: true },
  { id: "protese", icon: "protese", title: "Prótese capilar", text: "Aplicação feita na própria barbearia.", source: "[IG] legenda 'aplicação de prótese capilar'", confirmed: true },
  // Vieram do post de seleção de barbeiros (benefício anunciado a candidatos), não de fonte verificável para clientes:
  { id: "estrutura", icon: "estrutura", title: "Estrutura de alto padrão", text: "Cadeiras capitonê e bancadas preparadas para cada etapa do serviço.", source: "[IG] post de vagas — a confirmar", confirmed: false },
  { id: "treinamento", icon: "treinamento", title: "Treinamento contínuo", text: "A equipe passa por treinamentos para manter a técnica atualizada.", source: "[IG] post de vagas — a confirmar", confirmed: false },
];

export const marqueeWords = ["Bonellos", "Estilo", "Presença", "Identidade", "Precisão", "Imagem masculina"];

export const navLinks = [
  { id: "inicio", label: "Início" },
  { id: "servicos", label: "Serviços" },
  { id: "experiencia", label: "A experiência" },
  { id: "galeria", label: "Galeria" },
  { id: "localizacao", label: "Localização" },
] as const;
