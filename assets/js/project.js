/**
 * Script das páginas de projeto (/pt/projetos/<slug>/).
 *
 * Estas páginas são feitas para quem chega pelo Google ou por uma resposta de
 * IA, então carregam o mínimo: nada de Three.js, nada de preloader, nada de
 * render em runtime — o conteúdo já veio pronto no HTML. Aqui só mora o que
 * exige interação: a lupa da galeria e o botão de voltar ao topo.
 */

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const thumbs = $$('.mgallery__grid button');
if (thumbs.length) {
  const imgs = thumbs.map(b => $('img', b).src);
  let i = 0;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.innerHTML = `
    <img alt="">
    <div class="lightbox__nav">
      <button type="button" data-dir="-1" aria-label="Imagem anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" data-dir="1" aria-label="Próxima imagem"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    <button type="button" class="lightbox__x" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <p class="lightbox__count"></p>`;
  document.body.appendChild(box);

  const paint = () => {
    $('img', box).src = imgs[i];
    $('img', box).alt = `Peça ${i + 1} de ${imgs.length}`;
    $('.lightbox__count', box).textContent = `${i + 1} / ${imgs.length}`;
  };
  const step = (d) => { i = (i + d + imgs.length) % imgs.length; paint(); };
  const close = () => { box.hidden = true; document.body.classList.remove('is-locked'); };

  thumbs.forEach((b, n) => b.addEventListener('click', () => {
    i = n; paint(); box.hidden = false; document.body.classList.add('is-locked');
  }));

  box.addEventListener('click', e => {
    const nav = e.target.closest('[data-dir]');
    if (nav) return step(Number(nav.dataset.dir));
    if (e.target.closest('.lightbox__x') || e.target === box) close();
  });

  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
}
