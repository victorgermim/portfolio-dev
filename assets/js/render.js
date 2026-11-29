/**
 * Templates de HTML compartilhados entre o navegador (main.js) e o gerador
 * estático (tools/build.mjs).
 *
 * Regra desta camada: funções puras, sem DOM e sem import de dados. Quem
 * chama passa os dados. É isso que garante que a versão pré-renderizada e a
 * versão que o JS monta em runtime sejam a mesma coisa — se divergirem, o
 * Google vê uma página e o visitante vê outra.
 *
 * `base` é o prefixo até a raiz do site a partir da página atual:
 *   /pt/                   → '../'
 *   /pt/projetos/<slug>/   → '../../../'
 * Os caminhos em data.pt.js são escritos como '../assets/…' (relativos a
 * /pt/), então `rel()` troca esse '../' pelo prefixo certo de cada página.
 */

export const esc = (s) => String(s).replace(/[&<>"']/g, m => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]
));

export const rel = (path, base = '../') => base + String(path).replace(/^\.\.\//, '');

export const ICONS = {
  browser: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg>',
  code:    '<svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></svg>',
  palette: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H16a5 5 0 0 0 5-5c0-3.9-4-7-9-7Z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="9" r="1"/></svg>',
  rocket:  '<svg viewBox="0 0 24 24"><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2c.9-.9.9-2.3 0-3.2a2.2 2.2 0 0 0-3 .2Z"/><path d="M14.5 13.5 10 9s1-5 5.5-6.5C20 1 21.5 2.5 21.5 2.5S23 4 21.5 8.5 14.5 13.5 14.5 13.5Z"/><path d="m10 9-4 1-2 3 4 .5m6 0 .5 4 3-2 1-4"/></svg>'
};

const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>';

/* ─────────────────────────────────────────────────── seções da home ───── */

export const servicesHTML = (SERVICES) => SERVICES.map(s => `
  <li class="service reveal">
    <span class="service__ico" aria-hidden="true">${ICONS[s.icon] || ''}</span>
    <h3>${esc(s.title)}</h3>
    <p>${esc(s.text)}</p>
    <ul>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
  </li>`).join('');

export const processHTML = (PROCESS) => PROCESS.map(p => `
  <li class="step reveal">
    <span class="step__n">${esc(p.n)}</span>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.text)}</p>
  </li>`).join('');

export const skillsHTML = (SKILLS) => SKILLS.map(g => `
  <div class="skillgroup reveal">
    <h3>${esc(g.group)}</h3>
    <ul>
      ${g.items.map(([name, val]) => `
        <li class="skill">
          <b>${esc(name)}</b><i>${val}%</i>
          <span class="skill__track"><span class="skill__fill" data-val="${val}"></span></span>
        </li>`).join('')}
    </ul>
  </div>`).join('');

export const timelineHTML = (TIMELINE) => TIMELINE.map(t => `
  <li class="tl reveal">
    <div class="tl__top">
      <span class="tl__period">${esc(t.period)}</span>
      <h3>${esc(t.role)}</h3>
      <span class="tl__org">${esc(t.org)} · <em>${esc(t.place)}</em></span>
    </div>
    <p>${esc(t.text)}</p>
    <ul class="tl__bullets">${t.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
    <ul class="tl__tags">${t.tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  </li>`).join('');

/* Perguntas frequentes: <details> nativo, então funciona sem uma linha de JS
   — e o texto da resposta está no HTML, que é o que os robôs de IA leem. */
export const faqHTML = (FAQ) => FAQ.map(f => `
  <li class="faq reveal">
    <details>
      <summary><span>${esc(f.q)}</span><i aria-hidden="true"></i></summary>
      <div class="faq__a"><p>${esc(f.a)}</p></div>
    </details>
  </li>`).join('');

/* ──────────────────────────────────────────────────── card de projeto ──── */

/* O card abre uma URL de verdade. No navegador o main.js intercepta o clique
   e mostra o modal; sem JS (e para qualquer crawler) continua sendo um link
   comum para a página do projeto. */
export const projectURL = (p, base = '../') => `${base}pt/projetos/${p.slug}/`;

export const cardHTML = (p, base = '../') => `
  <li class="card reveal" data-kind="${esc(p.kind)}">
    <div class="card__shot">
      <img src="${esc(rel(p.thumb, base))}" alt="Captura do projeto ${esc(p.title)}" loading="lazy" decoding="async" width="760" height="475">
      <span class="card__tag">${esc(p.kindLabel)}</span>
      <span class="card__year">${esc(p.year)}</span>
    </div>
    <span class="card__glow" aria-hidden="true"></span>
    <div class="card__body">
      <p class="card__seg">${esc(p.segment)}</p>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.summary)}</p>
      <ul class="card__stack">${p.stack.slice(0, 4).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    </div>
    <a class="card__open" href="${esc(projectURL(p, base))}" data-slug="${esc(p.slug)}"><span>Abrir detalhes de ${esc(p.title)}</span></a>
  </li>`;

export const gridHTML = (list, base = '../') => list.map(p => cardHTML(p, base)).join('');

/* ──────────────────────────────────── corpo do projeto (modal e página) ── */

export const galleryList = (p, base = '../') => {
  if (!p.gallery) return [];
  return Array.from({ length: p.gallery }, (_, i) =>
    rel(`${p.galleryBase}${String(i + 1).padStart(2, '0')}.webp`, base));
};

/**
 * O miolo de um projeto. `mode: 'modal'` usa <h2> e o botão "Quero algo assim"
 * fecha o modal; `mode: 'page'` usa <h1> e o mesmo botão vira link para a home.
 */
export function projectBodyHTML(p, { base = '../', mode = 'modal' } = {}) {
  const imgs = galleryList(p, base);
  const page = mode === 'page';
  const H = page ? 'h1' : 'h2';
  const contato = page ? `${base}pt/#contato` : '#contato';

  const links = [];
  if (p.url) links.push(`<a class="btn btn--primary magnetic" href="${esc(p.url)}" target="_blank" rel="noopener">Ver site ao vivo<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>`);
  if (p.pdf) links.push(`<a class="btn btn--ghost magnetic" href="${esc(rel(p.pdf, base))}" target="_blank" rel="noopener">Baixar apresentação (PDF)<svg viewBox="0 0 24 24"><path d="M12 4v12m0 0 5-5m-5 5-5-5M4 20h16"/></svg></a>`);
  if (p.repo) links.push(`<a class="btn btn--ghost magnetic" href="${esc(p.repo)}" target="_blank" rel="noopener">Código no GitHub</a>`);
  links.push(`<a class="btn btn--ghost magnetic" href="${esc(contato)}"${page ? '' : ' data-close'}>Quero algo assim${page ? ARROW : ''}</a>`);

  return `
    <div class="mhero"><img src="${esc(rel(p.cover, base))}" alt="Projeto ${esc(p.title)}" loading="eager" decoding="async"></div>
    <div class="mbody">
      <span class="mbody__tag">${esc(p.kindLabel)}</span>
      <${H}${page ? '' : ' id="modalTitle"'}>${esc(p.title)}</${H}>
      <div class="mbody__meta">
        <span>Segmento: <b>${esc(p.segment)}</b></span>
        <span>Ano: <b>${esc(p.year)}</b></span>
        ${p.url ? `<span>Endereço: <b>${esc(p.url.replace(/^https?:\/\//, ''))}</b></span>` : ''}
      </div>
      <div class="mcols">
        <div>
          <p>${esc(p.description)}</p>
          <div class="mactions">${links.join('')}</div>
        </div>
        <div>
          <div class="mbox">
            <h4>Destaques</h4>
            <ul class="mlist">${p.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
          </div>
          <div class="mbox">
            <h4>Tecnologias</h4>
            <ul class="mstack">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
          </div>
        </div>
      </div>
      ${imgs.length ? `
      <div class="mgallery">
        <h4>Peças do projeto</h4>
        <div class="mgallery__grid">
          ${imgs.map((src, i) => `
            <button type="button" data-i="${i}" aria-label="Ampliar peça ${i + 1}">
              <img src="${esc(src)}" alt="${esc(p.title)} — peça ${i + 1}" loading="lazy" decoding="async">
            </button>`).join('')}
        </div>
      </div>` : ''}
    </div>`;
}
