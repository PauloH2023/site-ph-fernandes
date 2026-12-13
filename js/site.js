/* PH FERNANDES — motor de scrollytelling
 * Cada <section data-scene data-frames="pasta/"> é um filme controlado pela rolagem:
 *   - lê pasta/manifest.json  { desktop:{count,width,height,path,pad,ext,focus}, mobile:{...} }
 *   - quadro = min(total - 1, floor(progresso * total)), desenhado num <canvas> (cover) via rAF
 *   - textos .beat[data-in][data-out] entram por linhas com máscara e saem com fade,
 *     na MESMA timeline (scrub) do filme
 * Trocar os quadros de uma cena = trocar a pasta + manifest. O código não muda.
 */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPortrait = () => innerHeight > innerWidth;

  // Links da nav só aparecem se a seção existir (Loja futura entra sem rebuild)
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(a => {
    if (!document.querySelector(a.getAttribute('href'))) a.hidden = true;
  });

  if (reduced || !window.gsap || !window.ScrollTrigger) return; // fica o pôster estático

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // ---------- Lenis (rolagem suave) acoplado ao ticker do GSAP ----------
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  // ---------- Sequência de quadros ----------
  class FrameFilm {
    constructor(section) {
      this.section = section;
      this.base = section.dataset.frames;
      this.canvas = section.querySelector('.film');
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.poster = section.querySelector('.poster');
      this.target = 0; this.drawn = -1; this.dirty = true;
      this.frames = []; this.loaded = []; this.started = false;
      this.manifest = null; this.profile = null;
      this.ready = fetch(this.base + 'manifest.json').then(r => r.json()).then(m => {
        this.manifest = m; this.pickProfile();
      });
      new ResizeObserver(() => this.resize()).observe(this.canvas);
    }
    pickProfile() {
      const m = this.manifest;
      const name = isPortrait() && m.mobile ? 'mobile' : (m.desktop ? 'desktop' : 'mobile');
      if (this.profileName === name) return;
      this.profileName = name; this.profile = m[name];
      const n = this.profile.count;
      this.frames = new Array(n); this.loaded = new Uint8Array(n);
      this.drawn = -1; this.dirty = true;
      if (this.started) { this.loadToken = null; this.load(); }   // girou a tela: troca o conjunto
    }
    url(i) {
      const p = this.profile;
      return this.base + p.path + String(i + 1).padStart(p.pad, '0') + '.' + p.ext;
    }
    // ordem "grosso → fino": a rolagem já funciona com poucos quadros e vai refinando
    order(n) {
      const seen = new Uint8Array(n), out = [];
      for (let step = 16; step >= 1; step >>= 1)
        for (let i = 0; i < n; i += step) if (!seen[i]) { seen[i] = 1; out.push(i); }
      if (!seen[n - 1]) out.splice(1, 0, n - 1);
      return out;
    }
    load() {
      if (this.started && this.loadToken) return;
      this.started = true;
      this.ready.then(() => {
        const p = this.profile, list = this.order(p.count), token = {};
        this.loadToken = token;
        let next = 0, done = 0;
        const finished = () => { if (++done === list.length && this.onDone) this.onDone(); };
        const pump = () => {
          if (this.loadToken !== token || next >= list.length) return;
          const i = list[next++], img = new Image();
          img.decoding = 'async';
          img.onload = () => {
            if (this.loadToken !== token) return;
            this.frames[i] = img; this.loaded[i] = 1;
            if (Math.abs(i - this.target) < 24 || this.drawn < 0) this.dirty = true;
            finished(); pump();
          };
          img.onerror = () => { finished(); pump(); };
          img.src = this.url(i);
        };
        for (let k = 0; k < 6; k++) pump();
      });
    }
    nearest(i) {
      const n = this.loaded.length;
      for (let d = 0; d < n; d++) {
        if (i - d >= 0 && this.loaded[i - d]) return i - d;
        if (i + d < n && this.loaded[i + d]) return i + d;
      }
      return -1;
    }
    setProgress(p) {
      if (!this.profile) return;
      const n = this.profile.count;
      // floor(progresso × total), limitado ao último: cada quadro (inclusive o último) ocupa o mesmo trecho de rolagem,
      // então a cena termina exatamente no quadro que a próxima usa como primeiro
      const i = Math.min(n - 1, Math.max(0, Math.floor(p * n)));
      if (i !== this.target) { this.target = i; this.dirty = true; }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(this.canvas.clientWidth * dpr), h = Math.round(this.canvas.clientHeight * dpr);
      if (w && h && (w !== this.canvas.width || h !== this.canvas.height)) {
        this.canvas.width = w; this.canvas.height = h; this.dirty = true; this.drawn = -1;
      }
      if (this.manifest) this.pickProfile();
    }
    draw() {
      if (!this.dirty || !this.profile) return;
      const i = this.nearest(this.target);
      if (i < 0) return;
      if (i === this.drawn) { this.dirty = i !== this.target; return; }
      const img = this.frames[i], c = this.canvas, cw = c.width, ch = c.height;
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const s = Math.max(cw / iw, ch / ih), dw = iw * s, dh = ih * s;
      const [fx, fy] = this.profile.focus || [0.5, 0.5];
      // object-fit: cover + object-position (fx, fy): mesma regra do pôster, recorte idêntico
      const dx = (cw - dw) * fx, dy = (ch - dh) * fy;
      this.ctx.drawImage(img, dx, dy, dw, dh);
      this.drawn = i; this.dirty = i !== this.target;
      if (!this.canvas.classList.contains('on')) this.canvas.classList.add('on');
    }
  }

  // ---------- Timelines pareadas por cena ----------
  const films = [];
  const AT = { in: 0.07, stagger: 0.018, out: 0.05 };

  document.querySelectorAll('[data-scene]').forEach(section => {
    const film = section.querySelector('.film') ? new FrameFilm(section) : null;
    if (film) films.push(film);

    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    tl.set({}, {}, 1); // duração normalizada = 1 (progresso da rolagem)

    // .beat = bloco posicionado no palco; .item = bloco em fluxo (lista editorial). Mesma regra de tempo.
    section.querySelectorAll('.beat, .item').forEach(beat => {
      const lines = beat.querySelectorAll('.line > span');
      const tIn = beat.dataset.in, tOut = parseFloat(beat.dataset.out);
      if (tIn === 'intro') {
        // a 1ª fala entra no carregamento (máscara + translateY) e sai pela rolagem
        gsap.fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.25 });
      } else {
        const at = parseFloat(tIn);
        tl.fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: AT.in, ease: 'power3.out', stagger: AT.stagger }, at);
      }
      // data-dim: recua para segundo plano quando o próximo item assume o destaque
      const tDim = parseFloat(beat.dataset.dim);
      if (!isNaN(tDim)) tl.to(beat, { opacity: 0.32, duration: 0.05, ease: 'none' }, tDim);
      const tLit = parseFloat(beat.dataset.relight);   // volta ao destaque (lista completa)
      if (!isNaN(tLit)) tl.to(beat, { opacity: 1, duration: 0.05, ease: 'none' }, tLit);
      if (!isNaN(tOut)) {
        // saída: as linhas sobem pela máscara com opacidade cheia e o fade só fecha no fim,
        // então o texto nunca fica "meio apagado" e ilegível sobre a imagem
        tl.to(lines, { yPercent: -110, duration: AT.out, ease: 'power2.in', stagger: AT.stagger * 0.5 }, tOut);
        tl.to(beat, { autoAlpha: 0, duration: AT.out * 0.35, ease: 'none' }, tOut + AT.out * 0.75);
      }
    });
    // elementos que só saem de cena (dica "Role", véu no fim da cena que deságua no marinho)
    section.querySelectorAll('.cue[data-out], .scrim[data-out]').forEach(el =>
      tl.to(el, { autoAlpha: 0, duration: el.classList.contains('scrim') ? 0.12 : 0.03 }, parseFloat(el.dataset.out)));

    const chained = section.classList.contains('chain');
    if (!chained) section.classList.add('live');
    ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom',
      animation: tl, scrub: true,
      // cena encadeada: assume a tela exatamente quando a anterior chega ao último quadro
      onToggle: self => chained && section.classList.toggle('live', self.progress > 0 || self.isActive),
      onLeaveBack: () => chained && section.classList.remove('live'),
      onEnter: () => section.classList.add('live'),
      onUpdate: self => film && film.setProgress(self.progress),
      onRefresh: self => {
        if (chained) section.classList.toggle('live', self.progress > 0);
        if (film) film.setProgress(self.progress);
      },
    });

    if (film) {
      // 1ª cena: já. Demais: em fila (a anterior terminou de baixar) ou na hora,
      // se a pessoa chegar perto antes disso (ex.: clique na nav)
      const prev = films[films.length - 2];
      if (section.hasAttribute('data-preload') || !prev) film.load();
      else {
        const prevDone = prev.onDone;
        prev.onDone = () => { prevDone && prevDone(); film.load(); };
        new IntersectionObserver((es, io) => {
          if (es.some(e => e.isIntersecting)) { film.load(); io.disconnect(); }
        }, { rootMargin: '50% 0px' }).observe(section);
      }
    }
  });

  // um único laço de desenho para todos os filmes
  gsap.ticker.add(() => { for (const f of films) f.draw(); });
})();
