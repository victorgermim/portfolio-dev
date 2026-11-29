/**
 * Orquestração do portfólio: renderização das seções a partir de data.pt.js,
 * navegação, animações de entrada, galeria 3D, modal de projeto e formulário.
 */
import { BRAND, PROJECTS, SERVICES, TIMELINE, SKILLS, CLOUD, PROCESS, FAQ } from './data.pt.js';
import { esc, cardHTML, gridHTML, projectBodyHTML, galleryList, projectURL } from './render.js';

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE  = window.matchMedia('(pointer: coarse)').matches;

/* Caminho até a raiz do site, medido UMA vez no carregamento. Abrir um projeto
   troca a URL por pushState, e a partir daí '../assets/…' passaria a resolver
   a partir de /pt/projetos/<slug>/ — quebrando toda imagem remontada depois.
   Congelar a base aqui deixa o markup imune a isso. */
const SITE_ROOT = new URL('../', location.href).pathname;

/* ══════════════════════════════════════════════════════ 1. Preloader ═════ */
const preloader = $('#preloader');
const preBar = $('#preloaderBar');
let progress = 0;

const tick = setInterval(() => {
  progress = Math.min(progress + Math.random() * 18, 92);
  if (preBar) preBar.style.width = progress + '%';
}, 160);

function finishPreloader() {
  clearInterval(tick);
  if (preBar) preBar.style.width = '100%';
  setTimeout(() => {
    preloader?.classList.add('is-done');
    document.body.classList.remove('is-locked');
    setTimeout(() => preloader?.remove(), 800);
  }, 320);
}
document.body.classList.add('is-locked');
window.addEventListener('load', () => setTimeout(finishPreloader, 260));
setTimeout(finishPreloader, 6000); // trava de segurança
/* ═════════════════════════════════════════ 2. Renderização das seções ════ */
/* As seções estáticas (serviços, processo, stack, trajetória, perguntas e a
   grade de projetos) já vêm prontas no HTML, escritas por tools/build.mjs a
   partir de data.pt.js. O JS não as remonta no carregamento: remontar jogaria
   fora o HTML que o robô acabou de ler e faria a página piscar à toa.
   Os templates vivem em render.js e são os mesmos dos dois lados — o JS só
   volta a usá-los quando algo muda de verdade, como trocar o filtro. */

$('#year').textContent = new Date().getFullYear();

const workGrid = $('#workGrid');

function paintGrid(list) {
  workGrid.innerHTML = gridHTML(list, SITE_ROOT);
  const cards = $$('.card', workGrid);
  stagger(cards);
  cards.forEach(c => revealObserver.observe(c));
}
/* ═══════════════════════════════════════════════ 3. Animações de entrada ═ */
/* Motion, em quatro trabalhos (feedback, continuidade, atenção, timing):
   o stagger vive na custom property --i, lida pelo CSS. Nada aqui segura
   conteúdo: se o script falhar, .reveal continua visível (ver noscript). */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    revealObserver.unobserve(e.target);
    $$('.skill__fill', e.target).forEach(f => { f.style.width = f.dataset.val + '%'; });
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

/* Irmãos que entram juntos ganham índices crescentes — o olho segue a ordem
   de leitura em vez de receber tudo de uma vez. Teto de 7 para não atrasar. */
function stagger(els) {
  els.forEach((el, i) => el.style.setProperty('--i', Math.min(i, 7)));
}

function observeReveals() {
  const groups = new Map();
  $$('.reveal:not(.is-in)').forEach(el => {
    const key = el.parentElement || document.body;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
    revealObserver.observe(el);
  });
  groups.forEach(stagger);
}

/* ══════════════════════════════════════════════════════ 4. Navegação ═════ */
const nav = $('#nav');
const burger = $('#burger');
const mobileMenu = $('#mobileMenu');
const scrollProgress = $('#scrollProgress');

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('is-stuck', y > 40);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!open));
  burger.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
  mobileMenu.classList.toggle('is-open', !open);
  mobileMenu.toggleAttribute('inert', open);
  document.body.classList.toggle('is-locked', !open);
});
$$('a', mobileMenu).forEach(a => a.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', 'false');
  mobileMenu.classList.remove('is-open');
  mobileMenu.setAttribute('inert', '');
  document.body.classList.remove('is-locked');
}));

// Link ativo conforme a seção visível
const sections = $$('main section[id]');
const navLinks = $$('.nav__links a');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => sectionObserver.observe(s));

/* ══════════════════════════════════════════ 5. Cursor e ímã nos botões ═══ */
if (!COARSE && !REDUCED) {
  const cursor = $('#cursor');
  let cx = 0, cy = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY; cursor.classList.add('is-on');
  }, { passive: true });
  (function loop() {
    cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
    cursor.style.translate = `${cx}px ${cy}px`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', e => {
    const hot = e.target.closest('a, button, .card, input, textarea, select');
    cursor.classList.toggle('is-hot', !!hot);
  });

  // Efeito magnético
  const magnets = () => $$('.magnetic');
  document.addEventListener('pointermove', e => {
    magnets().forEach(el => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(r.width, r.height) * 0.9;
      if (dist < reach) {
        el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.28}px)`;
      } else if (el.style.transform) {
        el.style.transform = '';
      }
    });
  }, { passive: true });
}

/* ════════════════════════════════════════════════ 6. Esfera de tecnologias */
(function tagSphere() {
  const host = $('#tagSphere');
  if (!host) return;
  const R = host.offsetWidth / 2 || 170;
  const items = CLOUD.map((txt, i) => {
    const el = document.createElement('span');
    el.textContent = txt;
    host.appendChild(el);
    const phi = Math.acos(-1 + (2 * i + 1) / CLOUD.length);
    const theta = Math.sqrt(CLOUD.length * Math.PI) * phi;
    return { el, x: Math.cos(theta) * Math.sin(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(phi) };
  });

  let ax = -0.12, ay = 0.0022, mouseY = 0.0022, mouseX = -0.0012;
  host.parentElement.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect();
    mouseY = ((e.clientX - (r.left + r.width / 2)) / r.width) * 0.014;
    mouseX = -((e.clientY - (r.top + r.height / 2)) / r.height) * 0.014;
  }, { passive: true });

  function draw() {
    if (!REDUCED) { ay += (mouseY - ay) * 0.04; ax += (mouseX - ax) * 0.04; }
    const cy = Math.cos(ay), sy = Math.sin(ay), cx2 = Math.cos(ax), sx = Math.sin(ax);
    items.forEach(p => {
      let x = p.x * cy - p.z * sy;
      let z = p.x * sy + p.z * cy;
      let y = p.y * cx2 - z * sx;
      z = p.y * sx + z * cx2;
      p.x = x; p.y = y; p.z = z;
      // z negativo = mais perto do observador: maior e mais nítido
      const scale = 2.6 / (2.6 + z);
      p.el.style.transform = `translate(-50%,-50%) translate3d(${x * R}px, ${y * R}px, 0) scale(${scale.toFixed(3)})`;
      p.el.style.opacity = (0.32 + 0.68 * ((1 - z) / 2)).toFixed(3);
      p.el.style.zIndex = Math.round(100 - z * 50);
    });
    requestAnimationFrame(draw);
  }
  if (REDUCED) { ay = 0; ax = 0; draw(); } else draw();
})();

/* ════════════════════════════════════════════ 7. Projetos: filtro + views ═ */
let filter = 'all';
let view = REDUCED ? 'grid' : 'orbit';
let orbit = null;
const orbitWrap = $('#orbit');
const orbitCanvas = $('#orbitCanvas');
const orbitMeta = $('#orbitMeta');

const filtered = () => filter === 'all' ? PROJECTS : PROJECTS.filter(p => p.kind === filter);
const bySlug = (slug) => PROJECTS.find(p => p.slug === slug);

function paintOrbitMeta(item) {
  if (!item) return;
  $('.orbit__kind', orbitMeta).textContent = `${item.kindLabel} · ${item.year}`;
  $('.orbit__title', orbitMeta).textContent = item.title;
  $('.orbit__summary', orbitMeta).textContent = item.summary;
  $('#orbitOpen').dataset.slug = item.slug;
}

function applyView() {
  const orbitOn = view === 'orbit' && !!orbit;
  orbitWrap.hidden = !orbitOn;
  workGrid.style.display = orbitOn ? 'none' : '';
  $$('.viewtoggle__btn').forEach(b => {
    const on = b.dataset.view === view;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  if (orbitOn) requestAnimationFrame(() => orbit.resize());
}

function applyFilter(next) {
  filter = next;
  $$('.chip').forEach(c => {
    const on = c.dataset.filter === filter;
    c.classList.toggle('is-on', on);
    c.setAttribute('aria-selected', String(on));
  });
  const list = filtered();
  paintGrid(list);
  orbit?.setItems(list);
  paintOrbitMeta(list[0]);
}

$$('.chip').forEach(c => c.addEventListener('click', () => applyFilter(c.dataset.filter)));
$$('.viewtoggle__btn').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; applyView(); }));

/* O card é um <a> para /pt/projetos/<slug>/ — link de verdade, que o crawler
   segue e que abre em nova aba com ctrl/cmd. No clique comum a gente prefere
   o modal, que não recarrega a página. */
workGrid.addEventListener('click', e => {
  const link = e.target.closest('.card__open');
  if (!link) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  openModal(bySlug(link.dataset.slug));
});

$('#orbitPrev').addEventListener('click', () => orbit?.prev());
$('#orbitNext').addEventListener('click', () => orbit?.next());
$('#orbitOpen').addEventListener('click', e => openModal(bySlug(e.currentTarget.dataset.slug)));

/* ═══════════════════════════════════════════ 8. Modal de projeto + lightbox */
const modal = $('#modal');
const modalScroll = $('#modalScroll');
let lastFocus = null;
const HOME_TITLE = document.title;
let galleryImgs = [];
let galleryIdx = 0;

/* O miolo do modal é o mesmo HTML da página /pt/projetos/<slug>/ — um
   template só, em render.js. Se eu mantivesse duas cópias, uma hora o modal
   mostraria uma coisa e a página indexada outra. */
function openModal(p, { push = true } = {}) {
  if (!p) return;
  lastFocus = document.activeElement;
  galleryImgs = galleryList(p, SITE_ROOT);

  modalScroll.innerHTML = projectBodyHTML(p, { base: SITE_ROOT, mode: 'modal' });

  modal.hidden = false;
  document.body.classList.add('is-locked');
  modalScroll.scrollTop = 0;
  $('.modal__close', modal).focus();

  /* O projeto aberto ganha endereço na barra: dá para copiar o link, e o
     botão voltar fecha o modal em vez de sair do site. */
  if (push) {
    document.title = `${p.title} — ${BRAND.name}`;
    history.pushState({ slug: p.slug }, '', projectURL(p, SITE_ROOT));
  }
}

/* Fechar o modal desfaz o pushState, então o botão voltar do navegador e o X
   do modal levam exatamente ao mesmo lugar. `pop` evita o laço quando quem
   pediu o fechamento já foi o próprio popstate. */
function closeModal({ pop = false } = {}) {
  modal.hidden = true;
  document.body.classList.remove('is-locked');
  document.title = HOME_TITLE;
  lastFocus?.focus();
  if (!pop && history.state?.slug) history.back();
}

window.addEventListener('popstate', (e) => {
  const p = e.state?.slug ? bySlug(e.state.slug) : null;
  if (p) return openModal(p, { push: false });
  if (!modal.hidden) closeModal({ pop: true });
});

modal.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) {
    const link = e.target.closest('a[data-close]');
    closeModal();
    if (link) setTimeout(() => $('#contato').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }), 60);
    return;
  }
  const thumb = e.target.closest('.mgallery__grid button');
  if (thumb) openLightbox(Number(thumb.dataset.i));
});

/* --------------------------------------------------------------- lightbox */
const lightbox = document.createElement('div');
lightbox.className = 'lightbox';
lightbox.hidden = true;
lightbox.innerHTML = `
  <img alt="">
  <div class="lightbox__nav">
    <button type="button" data-dir="-1" aria-label="Imagem anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button type="button" data-dir="1" aria-label="Próxima imagem"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
  </div>
  <button type="button" class="lightbox__x" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  <p class="lightbox__count"></p>`;
document.body.appendChild(lightbox);

function paintLightbox() {
  $('img', lightbox).src = galleryImgs[galleryIdx];
  $('img', lightbox).alt = `Peça ${galleryIdx + 1} de ${galleryImgs.length}`;
  $('.lightbox__count', lightbox).textContent = `${galleryIdx + 1} / ${galleryImgs.length}`;
}
function openLightbox(i) { galleryIdx = i; paintLightbox(); lightbox.hidden = false; }
function stepLightbox(d) {
  galleryIdx = (galleryIdx + d + galleryImgs.length) % galleryImgs.length;
  paintLightbox();
}
lightbox.addEventListener('click', e => {
  const nav = e.target.closest('[data-dir]');
  if (nav) return stepLightbox(Number(nav.dataset.dir));
  if (e.target.closest('.lightbox__x') || e.target === lightbox) lightbox.hidden = true;
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!lightbox.hidden) lightbox.hidden = true;
    else if (!modal.hidden) closeModal();
  }
  if (!lightbox.hidden) {
    if (e.key === 'ArrowRight') stepLightbox(1);
    if (e.key === 'ArrowLeft') stepLightbox(-1);
  }
});

// Mantém o foco dentro do modal
modal.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || modal.hidden) return;
  const f = $$('a[href], button, input, select, textarea', modal).filter(el => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
  else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
});

/* ═══════════════════════════════════════════════════ 9. Formulário ═══════ */
const form = $('#contactForm');
const note = $('#formNote');

function setError(id, msg) {
  const field = $('#' + id).closest('.field');
  field.classList.toggle('is-bad', !!msg);
  $(`.field__err[data-for="${id}"]`).textContent = msg || '';
  return !msg;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#f-name').value.trim();
  const email = $('#f-email').value.trim();
  const subject = $('#f-subject').value;
  const message = $('#f-msg').value.trim();

  let ok = true;
  ok = setError('f-name', name.length < 2 ? 'Me diga como devo te chamar.' : '') && ok;
  ok = setError('f-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Confira o e-mail digitado.') && ok;
  ok = setError('f-msg', message.length < 12 ? 'Escreva um pouco mais sobre o projeto.' : '') && ok;
  if (!ok) { note.className = 'contact__note'; note.textContent = 'Faltou preencher alguma coisa acima.'; return; }

  const body = `Nome: ${name}\nE-mail: ${email}\nTipo de projeto: ${subject}\n\n${message}`;
  window.location.href =
    `mailto:${BRAND.email}?subject=${encodeURIComponent('[Portfólio] ' + subject + ' — ' + name)}&body=${encodeURIComponent(body)}`;

  note.className = 'contact__note is-ok';
  note.textContent = 'Abrindo seu aplicativo de e-mail… Se não abrir, me chame no WhatsApp ao lado.';
});

/* ════════════════════════════════════════════════ 10. Inicialização 3D ═══ */
/* A grade já veio pronta do build: aqui só ligamos o stagger e o observer
   nos cards que o HTML trouxe, sem remontar nada. */
const initialCards = $$(".card", workGrid);
stagger(initialCards);
initialCards.forEach(c => revealObserver.observe(c));
paintOrbitMeta(filtered()[0]);
observeReveals();

(async () => {
  if (REDUCED) { view = 'grid'; applyView(); return; }

  // WebGL disponível?
  const probe = document.createElement('canvas');
  const hasWebGL = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
  if (!hasWebGL) { view = 'grid'; applyView(); return; }

  try {
    const [{ initHero }, { createOrbit }] = await Promise.all([
      import('./hero.js'),
      import('./orbit.js')
    ]);

    initHero($('#heroCanvas'), { reduced: REDUCED });

    orbit = createOrbit(orbitCanvas, {
      onChange: paintOrbitMeta,
      onOpen: (item) => openModal(item),
      reduced: REDUCED
    });
    orbit?.setItems(filtered());
    applyView();
  } catch (err) {
    console.warn('3D indisponível, usando a grade:', err);
    view = 'grid';
    applyView();
  }
})();

applyView();
