/**
 * Gerador estático do portfólio.
 *
 *   node tools/build.mjs
 *
 * Por que isto existe: o site é HTML puro, o que já é o melhor caso para SEO
 * — mas o conteúdo morava só em data.pt.js e era injetado por JavaScript.
 * O Google até executa JS (com fila e atraso); GPTBot, ClaudeBot e
 * PerplexityBot não executam. Para esses, a página era um hero e sete títulos
 * vazios. Este script escreve o conteúdo dentro do HTML, então o que o robô
 * baixa já é a página inteira.
 *
 * O que ele faz:
 *   1. preenche os blocos <!--build:nome--> … <!--/build:nome--> em pt/index.html
 *   2. gera uma página real por projeto em pt/projetos/<slug>/
 *   3. gera assets/css/brand.css (cores), index.html da raiz e, se
 *      BRAND.logo estiver vazio, um monograma em assets/img/logo.svg
 *   4. gera sitemap.xml, robots.txt e llms.txt na raiz
 *
 * É idempotente: rodar de novo sobrescreve o miolo dos marcadores e regrava
 * as páginas de projeto. data.pt.js continua sendo a única fonte de verdade —
 * adicionou projeto lá, roda isto aqui e acabou.
 */

import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { BRAND, PROJECTS, SERVICES, TIMELINE, SKILLS, PROCESS, FAQ } from '../assets/js/data.pt.js';
import {
  esc, rel, servicesHTML, processHTML, skillsHTML, timelineHTML,
  faqHTML, gridHTML, projectBodyHTML
} from '../assets/js/render.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = String(BRAND.siteUrl).replace(/\/+$/, '');
const TODAY = new Date().toISOString().slice(0, 10);

const AUTOR = BRAND.fullName || BRAND.name;
const LOGO = BRAND.logo || '/assets/img/logo.svg';
const OG = SITE + BRAND.ogImage;
const written = [];

async function save(relPath, content) {
  const full = join(ROOT, relPath);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content, 'utf8');
  written.push(relPath);
}

/* Troca só o miolo entre os marcadores. Se o marcador não existir, falha alto
   em vez de gerar uma página silenciosamente incompleta. */
function fill(html, name, content) {
  const open = `<!--build:${name}-->`;
  const close = `<!--/build:${name}-->`;
  const i = html.indexOf(open);
  const j = html.indexOf(close);
  if (i === -1 || j === -1) throw new Error(`Marcador build:${name} não encontrado em pt/index.html`);
  return html.slice(0, i + open.length) + content + html.slice(j);
}

const ld = (obj) => `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;

/* ══════════════════════════════════════════════ dados estruturados ══════ */

/* WebSite + SearchAction: diz ao Google que /pt/ é uma versão de um site, não
   uma página solta. BreadcrumbList e FAQPage alimentam os motores de resposta. */
const webSiteLD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: `${BRAND.name} — Portfólio`,
  url: `${SITE}/pt/`,
  inLanguage: 'pt-BR',
  publisher: { '@type': 'Person', name: AUTOR, url: `${SITE}/pt/` }
};

const faqLD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(f => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a }
  }))
};

const sameAs = [BRAND.linkedin, BRAND.github].filter(Boolean);

const personLD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: AUTOR,
  alternateName: BRAND.name,
  url: `${SITE}/pt/`,
  image: SITE + LOGO,
  jobTitle: BRAND.jobTitle,
  ...(BRAND.email ? { email: `mailto:${BRAND.email}` } : {}),
  ...(BRAND.phoneIntl ? { telephone: BRAND.phoneIntl } : {}),
  address: { '@type': 'PostalAddress', addressLocality: BRAND.city, addressRegion: BRAND.region, addressCountry: BRAND.country },
  ...(sameAs.length ? { sameAs } : {}),
  knowsLanguage: BRAND.languages
};

const itemListLD = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: `Portfólio de projetos de ${BRAND.name}`,
  itemListElement: PROJECTS.map((p, i) => ({
    '@type': 'ListItem', position: i + 1, name: p.title, url: `${SITE}/pt/projetos/${p.slug}/`
  }))
};

/* O que é oferecido, em vocabulário que o schema.org entende. */
const serviceLD = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: `${BRAND.name} — ${BRAND.jobTitle}`,
  url: `${SITE}/pt/`,
  image: OG,
  ...(BRAND.phoneIntl ? { telephone: BRAND.phoneIntl } : {}),
  ...(BRAND.email ? { email: BRAND.email } : {}),
  areaServed: [
    { '@type': 'City', name: BRAND.city },
    { '@type': 'Country', name: BRAND.countryName }
  ],
  availableLanguage: BRAND.languages,
  address: {
    '@type': 'PostalAddress',
    addressLocality: BRAND.city,
    addressRegion: BRAND.region,
    addressCountry: BRAND.country
  },
  founder: { '@type': 'Person', name: AUTOR },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Serviços',
    itemListElement: SERVICES.map(s => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.title, description: s.text }
    }))
  }
};

function projectLD(p) {
  const url = `${SITE}/pt/projetos/${p.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': url,
    name: p.title,
    url,
    headline: p.title,
    description: p.summary,
    abstract: p.description,
    inLanguage: 'pt-BR',
    dateCreated: p.year,
    genre: p.segment,
    keywords: p.stack.join(', '),
    image: SITE + '/' + String(p.cover).replace(/^\.\.\//, ''),
    creator: { '@type': 'Person', name: AUTOR, url: `${SITE}/pt/` },
    ...(p.url ? { sameAs: p.url } : {})
  };
}

const breadcrumbLD = (p) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE}/pt/` },
    { '@type': 'ListItem', position: 2, name: 'Projetos', item: `${SITE}/pt/#projetos` },
    { '@type': 'ListItem', position: 3, name: p.title, item: `${SITE}/pt/projetos/${p.slug}/` }
  ]
});

/* ══════════════════════════════════════════ trechos da marca (BRAND) ═══ */

/* Nome com espaço inquebrável, para "Nome Sobrenome" não quebrar no topo. */
const nbspName = esc(BRAND.name).replace(/ /g, '&nbsp;');

const brandHTML = (href, label) => `<a class="nav__brand" href="${href}" aria-label="${esc(BRAND.name)}, ${label}">
    <span class="nav__logo" aria-hidden="true">${esc(BRAND.initials)}</span>
    <span class="nav__name">${nbspName}<em>${esc(BRAND.role)}</em></span>
  </a>`;

const footerHTML = (yearHTML) => `
  <div class="wrap foot__in">
    <p class="foot__brand"><span aria-hidden="true">${esc(BRAND.initials)}</span> ${esc(BRAND.name)}</p>
    <p class="foot__line">${esc(BRAND.tagline)}</p>
    <p class="foot__copy">© ${yearHTML} ${esc(AUTOR)} · Todos os direitos reservados</p>
  </div>
`;

const ICON = {
  whatsapp: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3.1-6.3L20 4l-1 3.2A7.9 7.9 0 0 1 20 12Z"/><path d="M8.5 9.5c0 4 2 6 6 6l1.5-1.5-2-1.5-1 1c-1-.4-2.1-1.5-2.5-2.5l1-1-1.5-2L8.5 9.5Z"/></svg>',
  email: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10v7M7.5 7.2v.1M11.5 17v-4a2.5 2.5 0 0 1 5 0v4"/></svg>',
  github: '<svg viewBox="0 0 24 24"><path d="M9 19c-4 1.3-4-2.2-6-2.7m12 5.4v-3.4c0-1 .1-1.4-.5-2 2.3-.2 4.5-1.1 4.5-5a3.9 3.9 0 0 0-1.1-2.7 3.6 3.6 0 0 0-.1-2.7s-.9-.3-2.9 1.1a10 10 0 0 0-5.2 0C7.7 4.6 6.8 4.9 6.8 4.9a3.6 3.6 0 0 0-.1 2.7A3.9 3.9 0 0 0 5.6 10.3c0 3.9 2.2 4.8 4.5 5-.4.4-.5.9-.5 1.5v4.9"/></svg>'
};

const contactCard = (href, icon, title, sub, external = true) => `
        <a class="contact__card magnetic" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>
          <span class="contact__ico" aria-hidden="true">${ICON[icon]}</span>
          <span><strong>${title}</strong><em>${esc(sub)}</em></span>
        </a>`;

/* "https://github.com/usuario" → "/usuario" */
const handle = (url) => String(url).replace(/^https?:\/\/(www\.)?[^/]+/, '');

/* Cada canal só aparece se estiver preenchido em BRAND. */
function contactHTML() {
  const cards = [];
  if (BRAND.whatsapp) cards.push(contactCard(`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(BRAND.whatsappMessage || '')}`, 'whatsapp', 'WhatsApp', BRAND.phoneDisplay));
  if (BRAND.email) cards.push(contactCard(`mailto:${BRAND.email}`, 'email', 'E-mail', BRAND.email, false));
  if (BRAND.linkedin) cards.push(contactCard(BRAND.linkedin, 'linkedin', 'LinkedIn', handle(BRAND.linkedin)));
  if (BRAND.github) cards.push(contactCard(BRAND.github, 'github', 'GitHub', handle(BRAND.github)));
  return cards.join('') + `

        <div class="contact__box">
          <p><strong>Atendimento</strong></p>
          <p>${esc(BRAND.city)} — ${esc(BRAND.region)}, ${esc(BRAND.countryName)}<br>${esc(BRAND.serviceArea)}<br>${esc(BRAND.languagesLabel)}</p>
        </div>
      `;
}

function headHTML() {
  const title = `${BRAND.name} — ${BRAND.jobTitle}`;
  const desc = `${BRAND.jobTitle} em ${BRAND.city}. ${BRAND.tagline}`;
  return `
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${esc(AUTOR)}">
<meta name="theme-color" content="#08090b">
<link rel="canonical" href="${SITE}/pt/">

<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(BRAND.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/pt/">
<meta property="og:image" content="${esc(OG)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(BRAND.name)} — ${esc(BRAND.role)}">
<meta name="twitter:card" content="summary_large_image">

<!-- Raiz-relativo de propósito: abrir um projeto troca a URL por pushState e
     o navegador reavalia o href do ícone. -->
<link rel="icon" href="${esc(LOGO)}">
<link rel="apple-touch-icon" href="${esc(LOGO)}">
`;
}

/* heroTitle e heroLead aceitam HTML de propósito (<em>, <strong>): são
   escritos por quem mantém o site, não por visitantes. */
const heroHTML = () => `
    <p class="hero__eyebrow reveal"><i aria-hidden="true"></i> ${esc(BRAND.availability)}</p>
    <h1 class="hero__title reveal">
${BRAND.heroTitle.map(l => `      <span class="line">${l}</span>`).join('\n')}
    </h1>
    <p class="hero__lead reveal">${BRAND.heroLead}</p>
    <div class="hero__cta reveal">
      <a class="btn btn--primary magnetic" href="#projetos">
        Ver os projetos
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>
      </a>
      <a class="btn btn--ghost magnetic" href="#contato">Falar comigo</a>
    </div>

    <dl class="hero__stats reveal">
${BRAND.stats.map(([n, t]) => `      <div><dt>${esc(n)}</dt><dd>${esc(t)}</dd></div>`).join('\n')}
    </dl>
  `;

const aboutHTML = () => `
    <header class="sechead reveal">
      <p class="sechead__tag">01 — Sobre</p>
      <h2 class="sechead__title">${esc(BRAND.aboutTitle)}</h2>
    </header>

    <div class="about">
      <div class="about__text reveal">
        <p class="lead">${esc(BRAND.aboutLead)}</p>
${BRAND.about.map(t => `        <p>${esc(t)}</p>`).join('\n')}

        <ul class="about__pills">
${BRAND.pills.map(t => `          <li>${esc(t)}</li>`).join('\n')}
        </ul>
${BRAND.cv ? `
        <a class="btn btn--ghost magnetic" href="..${esc(BRAND.cv)}" target="_blank" rel="noopener">
          Baixar currículo (PDF)
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12m0 0 5-5m-5 5-5-5M4 20h16"/></svg>
        </a>` : ''}
      </div>

      <ul class="pillars">
        <li class="pillar reveal">
          <span class="pillar__num">01</span>
          <h3>Código que não vira dívida</h3>
          <p>Arquitetura limpa, componentes reaproveitáveis e versionamento. O próximo desenvolvedor entende — mesmo que não seja eu.</p>
        </li>
        <li class="pillar reveal">
          <span class="pillar__num">02</span>
          <h3>Design com intenção</h3>
          <p>Cada bloco existe para responder a uma objeção ou empurrar para uma ação. Bonito é consequência, não objetivo.</p>
        </li>
        <li class="pillar reveal">
          <span class="pillar__num">03</span>
          <h3>Performance e busca</h3>
          <p>Imagens otimizadas, Core Web Vitals e estrutura semântica desde o primeiro commit. Site rápido é site encontrado.</p>
        </li>
      </ul>
    </div>
    `;

/* ═══════════════════════════════════════════════════════ home /pt/ ══════ */

async function buildHome() {
  let html = await readFile(join(ROOT, 'pt/index.html'), 'utf8');

  html = fill(html, 'head',       headHTML());
  html = fill(html, 'mark',       [...BRAND.initials].map(c => `<span>${esc(c)}</span>`).join(''));
  html = fill(html, 'brand',      brandHTML('#inicio', 'ir para o início'));
  html = fill(html, 'hero',       heroHTML());
  html = fill(html, 'about',      aboutHTML());
  html = fill(html, 'services',   servicesHTML(SERVICES));
  html = fill(html, 'process',    processHTML(PROCESS));
  html = fill(html, 'skills',     skillsHTML(SKILLS));
  html = fill(html, 'stacknote',  esc(BRAND.stackNote));
  html = fill(html, 'timeline',   timelineHTML(TIMELINE));
  html = fill(html, 'faq',        faqHTML(FAQ));
  html = fill(html, 'grid',       gridHTML(PROJECTS, '../'));
  html = fill(html, 'contactsub', esc(BRAND.contactSub));
  html = fill(html, 'contact',    contactHTML());
  html = fill(html, 'footer',     footerHTML(`<span id="year">${new Date().getFullYear()}</span>`));
  html = fill(html, 'jsonld',     '\n' + [personLD, itemListLD, webSiteLD, serviceLD, faqLD].map(ld).join('\n') + '\n');

  await save('pt/index.html', html);
}

/* ═══════════════════════════════════════ cores, logo e raiz do site ═════ */

const hexToRgb = (hex) => {
  const h = String(hex).replace('#', '');
  const n = parseInt(h.length === 3 ? [...h].map(c => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(',');
};

async function buildBrandAssets() {
  const c = BRAND.colors;
  await save('assets/css/brand.css', `/* Gerado por tools/build.mjs a partir de BRAND.colors (assets/js/data.pt.js).
   Não editar à mão: mude as cores lá e rode o build. */
:root{
  --a:     ${c.accent};
  --a-hi:  ${c.accentHi};
  --a-lo:  ${c.accentLo};
  --a-rgb: ${hexToRgb(c.accent)};
}
`);

  /* Sem logo próprio (BRAND.logo vazio), gera um monograma com as iniciais
     e a cor da marca. */
  if (!BRAND.logo) {
    await save('assets/img/logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="16" fill="${c.accent}"/>
  <text x="32" y="41" fill="#ffffff" font-family="system-ui, sans-serif" font-size="24" font-weight="700" text-anchor="middle" letter-spacing="-1">${esc(BRAND.initials)}</text>
</svg>
`);
  }

  /* A raiz do site só redireciona para a versão em português. */
  await save('index.html', `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${esc(BRAND.name)}</title>
<link rel="canonical" href="${SITE}/pt/">
<meta http-equiv="refresh" content="0; url=pt/">
</head>
<body>
<p><a href="pt/">Ir para o portfólio</a></p>
</body>
</html>
`);
}

/* ══════════════════════════════════════ páginas por projeto /pt/projetos ═ */

/* Cada projeto vira uma URL própria: o detalhe não fica só no modal, sem
   endereço e invisível para busca. */
function projectPage(p) {
  const base = '../../../';
  const url = `${SITE}/pt/projetos/${p.slug}/`;
  const title = `${p.title} — ${p.kindLabel} por ${BRAND.name}`;
  const desc = p.summary;
  const cover = SITE + '/' + String(p.cover).replace(/^\.\.\//, '');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${esc(AUTOR)}">
<meta name="theme-color" content="#08090b">
<link rel="canonical" href="${url}">

<meta property="og:type" content="article">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(BRAND.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(cover)}">
<meta name="twitter:card" content="summary_large_image">

<link rel="icon" href="${esc(LOGO)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}assets/css/style.css">
<link rel="stylesheet" href="${base}assets/css/brand.css">

${ld(projectLD(p))}
${ld(breadcrumbLD(p))}
</head>

<body class="is-project">

<a class="skip-link" href="#projeto">Pular para o projeto</a>

<header class="nav is-stuck" id="nav">
  ${brandHTML(`${base}pt/`, 'voltar ao início')}
  <nav class="nav__links" aria-label="Navegação principal">
    <a href="${base}pt/#projetos">Projetos</a>
    <a href="${base}pt/#servicos">Serviços</a>
    <a href="${base}pt/#perguntas">Perguntas</a>
  </nav>
  <div class="nav__actions">
    <a class="btn btn--sm btn--primary magnetic" href="${base}pt/#contato">Fazer um orçamento</a>
  </div>
</header>

<main class="projectpage" id="projeto">
  <nav class="crumbs" aria-label="Você está aqui">
    <a href="${base}pt/">Início</a>
    <span aria-hidden="true">/</span>
    <a href="${base}pt/#projetos">Projetos</a>
    <span aria-hidden="true">/</span>
    <span aria-current="page">${esc(p.title)}</span>
  </nav>

  <article class="projectpage__panel">
    ${projectBodyHTML(p, { base, mode: 'page' })}
  </article>

  <p class="projectpage__back">
    <a class="btn btn--ghost magnetic" href="${base}pt/#projetos">Ver os outros projetos</a>
  </p>
</main>

<footer class="foot">${footerHTML(String(new Date().getFullYear()))}</footer>

<script type="module" src="${base}assets/js/project.js"></script>
</body>
</html>
`;
}

async function buildProjects() {
  for (const p of PROJECTS) {
    await save(`pt/projetos/${p.slug}/index.html`, projectPage(p));
  }
}

/* ══════════════════════════════════════ robots, sitemap e llms.txt ══════ */

async function buildRobots() {
  await save('robots.txt', `# ${BRAND.name} — ${SITE}
# Gerado por tools/build.mjs. Não editar à mão.

User-agent: *
Allow: /

# Robôs de motores de resposta: liberados de propósito. Aparecer nas respostas
# de assistentes de IA vale mais aqui do que proteger conteúdo que já é
# público por definição — isto é um portfólio.
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);
}

async function buildSitemap() {
  const urls = [
    { loc: `${SITE}/pt/`, pri: '1.0', freq: 'monthly' },
    ...PROJECTS.map(p => ({ loc: `${SITE}/pt/projetos/${p.slug}/`, pri: '0.8', freq: 'yearly' }))
  ];

  const body = urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.pri}</priority>
  </url>`).join('\n');

  await save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<!-- Gerado por tools/build.mjs. Não editar à mão. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`);
}

/* llms.txt: convenção emergente, um resumo em Markdown do site para modelos
   de linguagem. Barato de manter e o único formato pensado para esse leitor. */
async function buildLlms() {
  const web = PROJECTS.filter(p => p.kind === 'web');
  const design = PROJECTS.filter(p => p.kind === 'design');
  const linha = (p) => `- [${p.title}](${SITE}/pt/projetos/${p.slug}/): ${p.summary}${p.url ? ` No ar em ${p.url}.` : ''}`;

  const contatos = [
    BRAND.email && `E-mail: ${BRAND.email}`,
    BRAND.whatsapp && `WhatsApp: ${BRAND.phoneDisplay}`,
    BRAND.linkedin && `LinkedIn: ${BRAND.linkedin}`,
    BRAND.github && `GitHub: ${BRAND.github}`
  ].filter(Boolean).map(c => `- ${c}`).join('\n');

  await save('llms.txt', `# ${BRAND.name}

> ${BRAND.jobTitle} em ${BRAND.city}, ${BRAND.region}, ${BRAND.countryName}. ${BRAND.tagline}

${BRAND.about.join('\n\n')}

${contatos}

## Serviços

${SERVICES.map(s => `- **${s.title}**: ${s.text} Inclui: ${s.items.join('; ')}.`).join('\n')}

## Processo

${PROCESS.map(p => `${p.n}. **${p.title}** — ${p.text}`).join('\n')}

## Projetos de desenvolvimento web

${web.map(linha).join('\n')}

## Projetos de design

${design.length ? design.map(linha).join('\n') : '- (nenhum)'}

## Perguntas frequentes

${FAQ.map(f => `### ${f.q}\n\n${f.a}`).join('\n\n')}

## Páginas

- [Portfólio em português](${SITE}/pt/)
${BRAND.cv ? `- [Currículo em PDF](${SITE}${BRAND.cv})\n` : ''}`);
}

/* ═══════════════════════════════════════════════════════════ execução ═══ */

async function main() {
  /* Projetos removidos do data.pt.js deixariam páginas órfãs indexadas.
     Zerar a pasta antes de escrever resolve. */
  const dir = join(ROOT, 'pt/projetos');
  if (existsSync(dir)) await rm(dir, { recursive: true });

  await buildBrandAssets();
  await buildHome();
  await buildProjects();
  await buildRobots();
  await buildSitemap();
  await buildLlms();

  console.log(`build ok — ${written.length} arquivos`);
  console.log(`  pt/index.html com ${PROJECTS.length} projetos, ${SERVICES.length} serviços, ${FAQ.length} perguntas`);
  console.log(`  ${PROJECTS.length} páginas em pt/projetos/`);
  console.log('  assets/css/brand.css, index.html, robots.txt, sitemap.xml, llms.txt');
}

main().catch(err => { console.error(err); process.exit(1); });
