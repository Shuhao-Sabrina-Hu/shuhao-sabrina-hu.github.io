/* No frameworks or third-party scripts. Everything runs in your browser. */
(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = $('#motion-toggle');
  let reduced = motionPreference.matches;
  try { const saved = localStorage.getItem('shuhao-reduce-motion'); if (saved !== null) reduced = saved === 'true'; } catch { /* Storage is optional. */ }
  function setMotion(value) {
    reduced = value;
    document.documentElement.classList.toggle('reduce-motion', value);
    motionButton.setAttribute('aria-pressed', String(value));
    motionButton.textContent = value ? 'Reduced motion on' : 'Reduce motion';
  }
  setMotion(reduced);
  motionButton.addEventListener('click', () => { setMotion(!reduced); try { localStorage.setItem('shuhao-reduce-motion', String(reduced)); } catch {} });
  motionPreference.addEventListener('change', event => setMotion(event.matches));
  $('#year').textContent = String(new Date().getFullYear());

  const menuButton = $('.menu-toggle');
  const navigation = $('#site-navigation');
  function closeMenu() { navigation.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); }
  menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); navigation.classList.toggle('open', open); });
  $$('.sidebar a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && navigation.classList.contains('open')) { closeMenu(); menuButton.focus(); } });
  document.addEventListener('click', event => { if (!$('.sidebar').contains(event.target)) closeMenu(); });
  matchMedia('(min-width: 761px)').addEventListener('change', closeMenu);

  const dialog = $('#project-dialog');
  let lastTrigger = null;
  function openProject(id, trigger) {
    const template = $(`#project-${id}`);
    if (!template) return;
    lastTrigger = trigger;
    $('#dialog-content').replaceChildren(template.content.cloneNode(true));
    dialog.showModal();
    document.body.classList.add('modal-open');
    dialog.scrollTop = 0;
    $('.dialog-close').focus({ preventScroll: true });
  }
  $$('[data-project]').forEach(button => button.addEventListener('click', event => {
    if (button.dataset.justDragged === 'true') { event.preventDefault(); return; }
    openProject(button.dataset.project, button);
  }));
  $('.dialog-close').addEventListener('click', () => dialog.close());
  // Close only when both the press and release occur outside the dialog.
  let backdropPress = false;
  dialog.addEventListener('pointerdown', event => { const r = dialog.getBoundingClientRect(); backdropPress = event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom; });
  dialog.addEventListener('click', event => { const r = dialog.getBoundingClientRect(); if (backdropPress && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close(); backdropPress = false; });
  dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); lastTrigger?.focus({ preventScroll: true }); });
  $$('[data-go]').forEach(button => button.addEventListener('click', () => {
    if (button.dataset.justDragged === 'true') return;
    const target = $(`#${button.dataset.go}`);
    if (target) { target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }); try { history.replaceState(null, '', `#${target.id}`); } catch { location.hash = target.id; } const heading = $('h2', target); heading?.setAttribute('tabindex', '-1'); heading?.focus({ preventScroll: true }); }
  }));

  const filters = $$('[data-filter]');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => { const selected = item === button; item.classList.toggle('active', selected); item.setAttribute('aria-pressed', String(selected)); });
    let count = 0;
    $$('.project').forEach(project => { const show = button.dataset.filter === 'all' || project.dataset.categories.split(' ').includes(button.dataset.filter); project.hidden = !show; if (show) count++; });
    $('#project-count').textContent = `${count} ${count === 1 ? 'project' : 'projects'}`;
  }));

  // Pointer and keyboard controls are equivalent. Small screens retain normal scrolling.
  const desktopBoard = matchMedia('(min-width: 761px)');
  const cards = $$('.draggable');
  let topLayer = 15;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const position = new WeakMap();
  function place(card, x, y) { position.set(card, {x,y}); card.style.setProperty('--dx', `${x}px`); card.style.setProperty('--dy', `${y}px`); }
  function resetBoard(announce = true) { cards.forEach(card => { place(card,0,0); card.style.zIndex = ''; }); if (announce) $('#board-status').textContent = 'The cards are back in their original positions.'; }
  cards.forEach(card => {
    place(card, 0, 0);
    card.addEventListener('pointerenter', () => { card.style.zIndex = String(++topLayer); });
    card.addEventListener('focus', () => { card.style.zIndex = String(++topLayer); });
    let drag = null;
    card.addEventListener('pointerdown', event => {
      if (!desktopBoard.matches || event.button !== 0) return;
      const current = position.get(card);
      const r = card.getBoundingClientRect(), board = $('.hero').getBoundingClientRect();
      drag = { id:event.pointerId, startX:event.clientX, startY:event.clientY, x:current.x, y:current.y, moved:false, minX:board.left+12-r.left, maxX:board.right-12-r.right, minY:board.top+55-r.top, maxY:board.bottom-60-r.bottom };
      card.dataset.justDragged = 'false';
      card.style.zIndex = String(++topLayer);
      card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX-drag.startX, dy = event.clientY-drag.startY;
      if (Math.hypot(dx,dy) > 5) drag.moved = true;
      if (!drag.moved) return;
      card.classList.add('dragging');
      place(card, drag.x+clamp(dx,drag.minX,drag.maxX), drag.y+clamp(dy,drag.minY,drag.maxY));
    });
    function endDrag(event) {
      if (!drag || event.pointerId !== drag.id) return;
      card.dataset.justDragged = String(drag.moved || event.type === 'pointercancel');
      if (card.hasPointerCapture(event.pointerId)) card.releasePointerCapture(event.pointerId);
      card.classList.remove('dragging');
      drag = null;
      // The click synthesized from pointerup fires before this flag clears.
      setTimeout(() => { card.dataset.justDragged = 'false'; }, 0);
    }
    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);
    card.addEventListener('keydown', event => {
      if (!desktopBoard.matches || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const {x,y} = position.get(card), step = event.shiftKey ? 24 : 12;
      const rect = card.getBoundingClientRect(), board = $('.hero').getBoundingClientRect();
      const dx = event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0;
      const dy = event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0;
      place(card, x+clamp(dx,board.left+12-rect.left,board.right-12-rect.right), y+clamp(dy,board.top+55-rect.top,board.bottom-60-rect.bottom));
      card.style.zIndex = String(++topLayer);
    });
  });
  $('#reset-board').addEventListener('click', () => resetBoard());
  desktopBoard.addEventListener('change', () => resetBoard(false));

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (!entry.isIntersecting) return; $$('.sidebar nav a').forEach(link => { if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current'); }); });
    }, {rootMargin:'-15% 0px -60% 0px', threshold:0});
    $$('main>section[id]').forEach(section => sectionObserver.observe(section));
  }
})();
