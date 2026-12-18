/* Rota 155 — interações do site (sem bibliotecas) */
(() => {
  const header = document.querySelector('.header');
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');

  /* ---------- Cabeçalho: some ao rolar para baixo, volta ao rolar para cima ---------- */
  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    if (!header.classList.contains('is-open')) {
      if (y > lastY && y > 20) header.classList.add('is-hidden');      // descendo
      else if (y < lastY - 4 || y <= 20) header.classList.remove('is-hidden'); // subindo
    }
    lastY = Math.max(y, 0);
    ticking = false;
  };
  onScroll();
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  // mostra o cabeçalho se alguém navegar por teclado até ele
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  /* ---------- Menu mobile ---------- */
  const setMenu = (open) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('resize', () => { if (window.innerWidth > 960) setMenu(false); });

  /* ---------- Link ativo no menu ---------- */
  const links = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => spy.observe(s));

  /* ---------- Animação de entrada ---------- */
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); reveal.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

  /* ---------- Vídeos de fundo ----------
     Celular, modo economia de dados ou "reduzir movimento": só a foto (bem mais leve).
     PC: o vídeo carrega quando aparece na tela e pausa quando sai. */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  const allowVideo = window.matchMedia('(min-width: 768px)').matches && !reduceMotion && !saveData;

  const playIfVisible = new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (v.dataset.poster && !v.poster) v.poster = v.dataset.poster; // a foto só baixa quando aparece
        if (!allowVideo) return;
        if (!v.src && v.dataset.src) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.lazy-video').forEach((v) => playIfVisible.observe(v));

  const hero = document.querySelector('.hero__video');
  if (hero && allowVideo) {
    hero.addEventListener('playing', () => hero.classList.add('is-playing'), { once: true });
    playIfVisible.observe(hero);
  }

  /* ---------- Abas de produtos ---------- */
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const selectTab = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      const v = panel.querySelector('video');
      if (v && !on) v.pause();
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      selectTab(tabs[(i + dir + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Modal de vídeo do YouTube (carrega só ao clicar) ---------- */
  const modal = document.getElementById('videoModal');
  const frame = document.getElementById('videoFrame');
  let lastFocus = null;

  // enquanto o vídeo está aberto, o resto da página fica "inerte" (teclado e leitor de tela ficam no vídeo)
  const background = [header, document.querySelector('main'), document.querySelector('.footer'), document.querySelector('.whats-float')];
  const setInert = (on) => background.forEach((el) => { if (el) el.inert = on; });

  const openVideo = (id, title) => {
    lastFocus = document.activeElement;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    iframe.title = title || 'Vídeo Rota 155';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
    modal.hidden = false;
    setInert(true);
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal__close').focus();
  };
  const closeVideo = () => {
    modal.hidden = true;
    frame.replaceChildren();
    setInert(false);
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('[data-video]').forEach((btn) =>
    btn.addEventListener('click', () => openVideo(btn.dataset.video, btn.dataset.title))
  );
  modal.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeVideo));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!modal.hidden) closeVideo();
    else if (header.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });

  /* ---------- Listas de eventos: abertas no PC, recolhidas no celular ---------- */
  const mqMobile = window.matchMedia('(max-width: 640px)');
  const syncEvents = () => document.querySelectorAll('.events__group').forEach((d) => { d.open = !mqMobile.matches; });
  syncEvents();
  mqMobile.addEventListener('change', syncEvents);

  /* ---------- Ano no rodapé ---------- */
  document.getElementById('ano').textContent = new Date().getFullYear();
})();
