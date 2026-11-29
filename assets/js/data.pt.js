/**
 * ARQUIVO DE CONFIGURAÇÃO DO PORTFÓLIO (PT-BR)
 * ============================================
 * Este é o único arquivo que você precisa editar para transformar o modelo no
 * seu portfólio: marca (nome, cores, logo, contato), textos, experiências,
 * habilidades, perguntas frequentes e projetos moram todos aqui.
 *
 * Depois de editar, rode:   node tools/build.mjs
 * O build reescreve pt/index.html, as páginas de projeto, a folha de cores
 * (assets/css/brand.css), robots.txt, sitemap.xml e llms.txt.
 *
 * Todos os dados abaixo são FICTÍCIOS. Troque pelos seus.
 */

/* ═══════════════════════════════════════════════════════ marca ═════════ */

export const BRAND = {
  /* Identidade */
  name: 'Seu Nome',                 // nome curto, aparece no topo e no rodapé
  fullName: 'Seu Nome Completo',    // usado em metadados e no copyright
  initials: 'SN',                   // monograma do logo e do preloader
  role: 'Dev & Designer',           // linha curta abaixo do nome
  jobTitle: 'Desenvolvedor Web e Designer',
  tagline: 'Construindo produtos digitais, uma linha de código por vez.',

  /* Endereço público do site, sem barra no final. Usado em canonical,
     sitemap, robots, llms.txt e dados estruturados. */
  siteUrl: 'https://exemplo.com',

  /* Cores. O build gera assets/css/brand.css e as cenas 3D leem a mesma cor. */
  colors: {
    accent: '#7c5cff',    // cor principal de destaque
    accentHi: '#9c84ff',  // versão mais clara (hover, ênfase)
    accentLo: '#5b3df0'   // versão mais escura (gradientes)
  },

  /* Logo/favicon (caminho a partir da raiz do site, ex.: '/assets/img/meu-logo.svg') e imagem de
     compartilhamento 1200×630 (veja tools/og-card.html). */
  logo: '',                         // vazio = o build gera um monograma com as iniciais
  ogImage: '/assets/img/og-card.png',

  /* Contato */
  email: 'contato@exemplo.com',
  phoneDisplay: '(11) 90000-0000',
  phoneIntl: '+55-11-90000-0000',
  whatsapp: '5511900000000',        // só dígitos, com DDI; '' esconde o card
  whatsappMessage: 'Olá, vim pelo seu portfólio.',
  linkedin: 'https://www.linkedin.com/in/seu-perfil',   // '' esconde o card
  github: 'https://github.com/seu-usuario',             // '' esconde o card

  /* Localização e atendimento */
  city: 'Cidade Exemplo',
  region: 'UF',
  country: 'BR',
  countryName: 'Brasil',
  languages: ['pt-BR', 'en'],
  languagesLabel: 'Português · Inglês',
  serviceArea: 'Projetos remotos em todo o Brasil e no exterior',

  /* Currículo em PDF (caminho a partir da raiz). '' esconde o botão. */
  cv: '',

  /* Topo da página */
  availability: 'Disponível para novos projetos',
  heroTitle: ['Eu construo o site', 'que faz o seu cliente <em>decidir</em>.'],
  heroLead:
    'Sou <strong>Seu Nome</strong>, desenvolvedor web e designer. Uno código limpo, identidade visual e SEO técnico para transformar uma ideia em um produto que funciona na tela — e converte fora dela.',
  stats: [
    ['10+', 'projetos entregues'],
    ['5', 'anos entre código e design'],
    ['2', 'idiomas no atendimento']
  ],

  /* Seção "Sobre" */
  aboutTitle: 'O profissional híbrido que o seu projeto precisava contratar duas vezes.',
  aboutLead: 'A maioria dos projetos morre no vão entre quem desenha e quem programa. Eu ocupo esse vão.',
  about: [
    'Comecei pelo design, passei por marketing e hoje trabalho como desenvolvedor full-stack. Esse caminho me deu uma vantagem simples: eu entendo o objetivo de negócio antes de abrir o editor de layout, e entendo a consequência técnica antes de aprovar uma tela.',
    'Na prática, isso significa um único interlocutor do briefing ao deploy — identidade visual, interface, código, performance e busca orgânica tratados como partes da mesma decisão.'
  ],
  pills: ['Graduação em Exemplo — Universidade Exemplo', 'Curso de Front-End — Escola Exemplo', 'Inglês fluente', 'Cidade Exemplo, UF'],
  stackNote: 'Sempre em movimento: hoje aprofundando arquitetura de front-end, WebGL e automações aplicadas a produto.',

  /* Seção de contato */
  contactSub: 'Respondo em até 24 horas. Se for urgente, me chame direto no WhatsApp.'
};

/* ═══════════════════════════════════════════════════════ projetos ══════ */

/**
 * cover  → imagem grande usada no modal e na página do projeto
 * thumb  → imagem leve usada no card e na galeria 3D
 * accent → cor do projeto (opcional, hoje não usada pelo layout)
 * kind   → 'web' ou 'design' (filtro da grade)
 * url    → endereço do projeto no ar (opcional)
 * repo   → repositório público (opcional)
 * pdf, gallery, galleryBase → apresentação e peças de um projeto de design
 *
 * Caminhos de imagem são relativos a /pt/ (por isso começam com '../').
 */
export const PROJECTS = [
  {
    slug: 'loja-exemplo',
    title: 'Loja Exemplo',
    kind: 'web',
    kindLabel: 'Desenvolvimento Web',
    year: '2026',
    segment: 'Varejo',
    accent: '#7c5cff',
    cover: '../assets/img/projetos/loja-exemplo.svg',
    thumb: '../assets/img/projetos/loja-exemplo.svg',
    url: 'https://exemplo.com',
    summary:
      'Site institucional com catálogo e pedido de orçamento para uma loja fictícia.',
    description:
      'Projeto de demonstração: um site leve, responsivo e pensado para uma única conversão — o pedido de orçamento. Catálogo navegável por categoria, prova social acima da dobra e SEO técnico desde a estrutura.',
    highlights: [
      'Catálogo navegável por categoria',
      'Chamada para orçamento repetida ao longo da página',
      'HTML semântico e Core Web Vitals no verde'
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'SEO Técnico']
  },
  {
    slug: 'painel-exemplo',
    title: 'Painel Exemplo',
    kind: 'web',
    kindLabel: 'Sistema Web',
    year: '2025',
    segment: 'Serviços',
    accent: '#5b3df0',
    cover: '../assets/img/projetos/painel-exemplo.svg',
    thumb: '../assets/img/projetos/painel-exemplo.svg',
    repo: 'https://github.com/seu-usuario/painel-exemplo',
    summary:
      'Aplicação web com área logada, cadastro em etapas e painel de indicadores.',
    description:
      'Projeto de demonstração: uma aplicação com autenticação, cadastro dividido em etapas com validação campo a campo e um painel que mostra indicadores do usuário em tempo real.',
    highlights: [
      'Cadastro em etapas com validação',
      'Autenticação e área logada',
      'Painel de indicadores com gráficos'
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS']
  },

  /* ---------- Design gráfico / UI-UX ---------- */

  {
    slug: 'marca-exemplo',
    title: 'Marca Exemplo',
    kind: 'design',
    kindLabel: 'Design Gráfico',
    year: '2025',
    segment: 'Identidade visual',
    accent: '#9c84ff',
    cover: '../assets/img/projetos/marca-exemplo.svg',
    thumb: '../assets/img/projetos/marca-exemplo.svg',
    summary:
      'Identidade visual e kit para redes sociais de uma marca fictícia.',
    description:
      'Projeto de demonstração: construção de marca do símbolo à aplicação — conceito, paleta, tipografia, papelaria e peças para redes sociais. As peças e a apresentação em PDF entram pelos campos gallery, galleryBase e pdf.',
    highlights: [
      'Conceito de marca e construção do logotipo',
      'Paleta, tipografia e regras de aplicação',
      'Peças de divulgação para redes sociais'
    ],
    stack: ['Figma', 'Illustrator', 'Photoshop']
  }
];

/* ═══════════════════════════════════════════════════════ serviços ══════ */

export const SERVICES = [
  {
    icon: 'browser',
    title: 'Sites e Landing Pages',
    text: 'Sites institucionais e páginas de conversão construídos do zero, rápidos, responsivos e prontos para ranquear.',
    items: ['Design sob medida', 'Responsivo de verdade', 'Copy orientada a conversão', 'Painel ou CMS opcional']
  },
  {
    icon: 'code',
    title: 'Sistemas e Integrações',
    text: 'Aplicações web, APIs e automações que conectam o site ao que já roda dentro da empresa.',
    items: ['APIs REST', 'Integrações com CRM e ERP', 'Automações e disparos', 'Painéis e dashboards']
  },
  {
    icon: 'palette',
    title: 'Identidade Visual e UI',
    text: 'Marca, sistema visual e interface desenhados juntos, para o site parecer a mesma empresa do cartão de visita.',
    items: ['Logotipo e manual de marca', 'Design system', 'Peças para redes sociais', 'Protótipo navegável']
  },
  {
    icon: 'rocket',
    title: 'SEO e Performance',
    text: 'Diagnóstico técnico e otimização para o site carregar rápido e aparecer para quem está procurando.',
    items: ['Auditoria técnica de SEO', 'Core Web Vitals', 'Estrutura de conteúdo', 'Analytics e eventos']
  }
];

/* ═══════════════════════════════════════════════════════ trajetória ════ */

export const TIMELINE = [
  {
    period: '2024 — Hoje',
    role: 'Desenvolvedor Full-Stack',
    org: 'Empresa Exemplo',
    place: 'Cidade Exemplo, UF',
    text: 'Desenvolvimento de sistemas internos, portais e integrações, unindo front-end dinâmico a APIs no back-end.',
    bullets: [
      'APIs REST com banco relacional e arquitetura em camadas',
      'Automações e integrações com serviços de e-mail e mensagens',
      'Dashboards analíticos e otimização de consultas SQL'
    ],
    tags: ['React', 'Next.js', 'Node.js', 'PostgreSQL']
  },
  {
    period: '2022 — Hoje',
    role: 'Desenvolvedor Front-End e Designer',
    org: 'Autônomo',
    place: 'Remoto',
    text: 'Criação de sites responsivos ponta a ponta para pequenas e médias empresas de vários segmentos.',
    bullets: [
      'Tradução de requisitos de negócio em interfaces funcionais',
      'SEO técnico aplicado desde a estrutura',
      'Entrega completa: design, código, publicação e acompanhamento'
    ],
    tags: ['React', 'Vue.js', 'TypeScript', 'Figma']
  },
  {
    period: '2020 — 2022',
    role: 'Analista de Marketing Digital',
    org: 'Agência Exemplo',
    place: 'Cidade Exemplo, UF',
    text: 'Marketing de conteúdo, SEO e otimização de landing pages — a origem do olhar para funil e conversão.',
    bullets: [
      'Reestruturação de conteúdo para busca orgânica',
      'Testes A/B em páginas de captura'
    ],
    tags: ['SEO', 'Google Analytics', 'CRO']
  }
];

/* ═══════════════════════════════════════════════════════ habilidades ═══ */

export const SKILLS = [
  { group: 'Front-End', items: [['React', 90], ['Next.js', 85], ['TypeScript', 85], ['Vue.js', 75], ['Tailwind CSS', 90], ['HTML5 / CSS3', 95]] },
  { group: 'Back-End', items: [['Node.js', 85], ['PostgreSQL', 80], ['SQL', 80], ['PHP', 70], ['REST APIs', 85], ['Python', 60]] },
  { group: 'Design', items: [['UI/UX Design', 85], ['Figma', 85], ['Photoshop', 75], ['Illustrator', 70], ['Design System', 80], ['Prototipagem', 85]] },
  { group: 'Estratégia', items: [['SEO Técnico', 90], ['Google Analytics', 80], ['CRO / Testes A/B', 75], ['Git / CI-CD', 85], ['Acessibilidade', 80], ['Copywriting', 70]] }
];

/* Palavras da esfera 3D da seção Stack. */
export const CLOUD = [
  'React', 'Next.js', 'TypeScript', 'Vue.js', 'Node.js', 'PostgreSQL',
  'Tailwind', 'Figma', 'SEO', 'GSAP', 'Three.js', 'PHP', 'Git', 'Vite',
  'Photoshop', 'Illustrator', 'SQL', 'CI/CD', 'UX', 'A11y'
];

/* ═══════════════════════════════════════════════════════ processo ══════ */

export const PROCESS = [
  {
    n: '01',
    title: 'Descoberta',
    text: 'Entendo o negócio, o público e a única ação que o site precisa provocar. Sem isso, design vira decoração.'
  },
  {
    n: '02',
    title: 'Design',
    text: 'Estrutura, identidade e protótipo navegável. Você aprova vendo, não imaginando.'
  },
  {
    n: '03',
    title: 'Desenvolvimento',
    text: 'Código limpo, responsivo e rápido, com SEO técnico e acessibilidade desde a primeira linha.'
  },
  {
    n: '04',
    title: 'Lançamento',
    text: 'Publicação, medição, ajustes e acompanhamento. O site entra no ar preparado para evoluir.'
  }
];

/**
 * Perguntas frequentes.
 *
 * Alimentam a seção da página, o schema FAQPage e o llms.txt. Escreva cada
 * resposta de forma autossuficiente: motores de resposta a leem fora de
 * contexto, sem o resto do site em volta.
 */
export const FAQ = [
  {
    q: 'Quanto custa um site com você?',
    a: 'Depende do escopo, e o preço é fechado antes de começar — nada de orçamento por hora que surpreende no fim. Uma landing page, um site institucional com blog e um sistema web têm faixas diferentes, definidas depois de uma conversa de descoberta. Conte o que a sua empresa faz e eu respondo com um número e um prazo, sem compromisso.'
  },
  {
    q: 'Qual é o prazo médio de entrega?',
    a: 'Uma landing page leva de uma a duas semanas. Um site institucional completo, de três a cinco semanas. Sistemas e integrações variam conforme o que precisa ser conectado. O prazo é acordado na proposta e acompanhado por etapas — descoberta, design, desenvolvimento e lançamento.'
  },
  {
    q: 'Você atende remotamente?',
    a: 'Sim. Atendo remotamente em todo o Brasil e no exterior, com reuniões por vídeo, entregas versionadas e acompanhamento por e-mail ou mensagem.'
  },
  {
    q: 'O que exatamente está incluso na entrega?',
    a: 'Design da interface com protótipo navegável, desenvolvimento do site, SEO técnico, otimização de performance, publicação no ar e acompanhamento pós-lançamento. Como design e código ficam com a mesma pessoa, você não precisa mediar uma conversa entre designer e programador.'
  },
  {
    q: 'Você faz manutenção depois que o site entra no ar?',
    a: 'Faço. Depois do lançamento existe acompanhamento para ajustes, e manutenção contínua pode ser contratada à parte. O código é entregue versionado em Git, então outro desenvolvedor consegue continuar o trabalho quando você quiser.'
  },
  {
    q: 'Quais tecnologias você usa?',
    a: 'No front-end, React, Next.js, Vue.js, TypeScript e Tailwind CSS, além de HTML, CSS e JavaScript puros quando o projeto pede um site leve. No back-end, Node.js, PHP e PostgreSQL. Em design, Figma, Photoshop e Illustrator. A escolha vem do problema, não da moda.'
  },
  {
    q: 'O site vai aparecer no Google?',
    a: 'SEO técnico entra desde a primeira linha de código: HTML semântico, dados estruturados, imagens otimizadas, Core Web Vitals e arquitetura de conteúdo. Isso cria a base para ranquear. A posição também depende de concorrência e de conteúdo publicado ao longo do tempo, por isso não prometo primeira página.'
  }
];
