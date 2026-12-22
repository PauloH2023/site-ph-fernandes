/* PH FERNANDES — motor de scrollytelling
 * Cada <section data-scene data-frames="pasta/"> é um filme controlado pela rolagem:
 *   - lê pasta/manifest.json  { desktop:{count,width,height,path,pad,ext,focus}, mobile:{...} }
 *   - quadro = floor(progresso * (total - 1)) + mistura com o seguinte pela fração; playhead suavizado (scrub)
 *   - textos .beat[data-in][data-out] entram por linhas com máscara e saem com fade,
 *     na MESMA timeline (scrub) do filme
 * Trocar os quadros de uma cena = trocar a pasta + manifest. O código não muda.
 */
(() => {
  'use strict';

  const conn = navigator.connection || {};
  // Estático só quando a pessoa pediu (movimento reduzido / economia de dados) ou a rede é 2G de fato.
  // '3g' saiu daqui: o Chrome rotula assim qualquer desktop com rede um pouco lenta, e o site inteiro
  // virava pôster parado (foi o "site estático" da inspeção do MAPA-CENAS-SITE). Os quadros já
  // carregam progressivos e com pôster-first; rede lenta só demora mais a ficar nítida.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    || conn.saveData === true || /(^|-)2g$/.test(conn.effectiveType || '');
  if (reduced) document.documentElement.classList.add('static');   // pôster por cena, sem pin
  const motivoParado = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'o aparelho pede movimento reduzido'
    : conn.saveData === true ? 'economia de dados (Save-Data) ligada' : /(^|-)2g$/.test(conn.effectiveType || '') ? 'rede 2G' : '';
  // ?diag=1 no link: painel com o estado do filme do hero, para conferir no aparelho de quem testa
  const diag = /[?&]diag=1/.test(location.search) ? (() => {
    const el = document.createElement('pre');
    el.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99;margin:0;padding:8px 10px;max-width:92vw;white-space:pre-wrap;'
      + 'font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#f4efe4;background:rgba(5,12,23,.88);border:1px solid #c9a227;border-radius:8px;pointer-events:none';
    document.body.appendChild(el); return txt => { el.textContent = txt; };
  })() : null;
  if (diag) diag('modo: ' + (reduced ? 'PARADO — ' + motivoParado : 'animado (carregando…)'));
  const isPortrait = () => innerHeight > innerWidth;

  // Vitrine: cada demo lê o link de data-demo. Vazio = "link em breve" e nada clicável além do WhatsApp.
  document.querySelectorAll('.demo').forEach(card => {
    const url = (card.dataset.demo || '').trim(), open = card.querySelector('.demo-abrir');
    card.classList.toggle('has-link', !!url);
    if (open) { if (url) open.href = url; else open.remove(); }
  });

  // Cartões e blocos em fluxo: surgem um a um ao entrar na tela (funciona sem pin e sem GSAP)
  const rv = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const sib = [...e.target.parentElement.children].filter(x => x.classList.contains('reveal'));
      e.target.style.transitionDelay = (Math.max(0, sib.indexOf(e.target)) % 3) * 0.09 + 's';
      e.target.classList.add('in'); io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  // Topo com fundo só quando está sobre Serviços/Vitrine (fluxo): ali o texto passa por baixo dele.
  // Vale também no modo estático (fica antes do retorno).
  const nav = document.querySelector('.nav');
  const fluxos = [...document.querySelectorAll('.flow-section')];
  if (nav && fluxos.length) {
    let pendente = false;
    const confere = () => {
      pendente = false;
      const base = nav.getBoundingClientRect().bottom;
      nav.classList.toggle('nav-solida', fluxos.some(sec => { const r = sec.getBoundingClientRect(); return r.top < base && r.bottom > 0; }));
    };
    const agenda = () => { if (!pendente) { pendente = true; requestAnimationFrame(confere); } };
    addEventListener('scroll', agenda, { passive: true });
    addEventListener('resize', agenda);
    confere();
  }

  // Links da nav só aparecem se a seção existir (Loja futura entra sem rebuild)
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(a => {
    if (!document.querySelector(a.getAttribute('href'))) a.hidden = true;
  });

  if (reduced || !window.gsap || !window.ScrollTrigger) {   // fica o pôster estático de cada cena
    if (diag) diag('modo: PARADO — ' + (motivoParado || 'GSAP/ScrollTrigger não carregaram'));
    document.documentElement.classList.add('static'); return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // fontes chegam depois do 1º cálculo: recalcula as pistas (SKILL-06)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());

  // ---------- CENA 4 · SERVIÇOS: cartões pousam um por vez, o preço pousa por último ----------
  // O pouso é um estado (.pousou), nunca uma posição do scrub: entrou, pousou, ficou (sem replay).
  // Desktop com altura suficiente: cena presa de 300vh e os 5 cartões pousam na timeline da pista.
  // Senão: fluxo normal e cada cartão pousa ao entrar na tela.
  const svc = document.getElementById('servicos');
  const vit = document.getElementById('vitrine');
  const vh = () => innerHeight;
  if (svc) {
    document.documentElement.classList.add('seq');
    const cards = [...svc.querySelectorAll('.pkg')];
    const stage = svc.querySelector('.svc-stage');
    const pousa = c => c.classList.add('pousou');
    // "Quero este": filete de luz dourada atravessa o cartão (Premium ~1 s, demais ~0,6 s) AO MESMO TEMPO que o
    // WhatsApp abre — o link segue normal e imediato (sem preventDefault, sem espera: abrir depois de um atraso
    // o Safari bloquearia). 2º toque durante a luz: vai direto, sem repetir a transição.
    cards.forEach(c => {
      const a = c.querySelector('.demo-acoes .pill'); if (!a) return;
      a.addEventListener('click', () => {
        if (c.classList.contains('cta-luz')) { c.classList.remove('cta-luz'); return; }
        c.classList.add('cta-luz');
        clearTimeout(c._luz); c._luz = setTimeout(() => c.classList.remove('cta-luz'), c.classList.contains('pkg-premium') ? 1100 : 700);
      });
    });
    let triggers = [];
    svc._monta = () => {
      triggers.forEach(t => t.kill()); triggers = [];
      svc.classList.toggle('pin-on', innerWidth >= 1024 && vh() >= 640);
      if (svc.classList.contains('pin-on') && stage.scrollHeight > vh() + 2) svc.classList.remove('pin-on');   // não cabe: sem pin
      if (svc.classList.contains('pin-on')) {
        // híbrido: entrou na cena, os cartões pousam sozinhos, um a um (o preço por último em cada um), e assentam
        triggers.push(ScrollTrigger.create({ trigger: svc, start: 'top 65%', once: true,
          onEnter: () => cards.forEach((c, i) => setTimeout(() => pousa(c), 120 + i * 260)) }));
      } else {
        cards.forEach(c => triggers.push(ScrollTrigger.create({ trigger: c, start: 'top 90%', once: true, onEnter: () => pousa(c) })));
      }
    };
    svc._monta();
  }

  // ---------- CENA 5 · VITRINE: trilho horizontal preso, dirigido pela rolagem vertical ----------
  if (vit) {
    const track = vit.querySelector('.vit-track');
    let tw = null;
    vit._monta = () => {
      if (tw) { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); tw = null; }
      gsap.set(track, { x: 0 });
      // 22/12: sem trilho preso (o título quebrava em 3 linhas gigantes e sobrava um vão depois dos cartões)
      vit.classList.remove('pin-on');
      if (!vit.classList.contains('pin-on')) { vit.style.height = ''; return; }
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      vit.style.height = (vh() + dist()) + 'px';
      vit.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));   // os cartões entram pelo trilho
      tw = gsap.to(track, { x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: vit, start: 'top top', end: 'bottom bottom', scrub: 0.7, invalidateOnRefresh: true } });
    };
    vit._monta();
  }
  // prender ou não depende da altura real do texto: refaz a conta quando as fontes terminam de carregar
  // (antes a decisão saía com a fonte provisória e o palco podia ficar mais alto que a tela, cortando cartões)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { svc && svc._monta(); vit && vit._monta(); ScrollTrigger.refresh(); });
  // trocou de faixa (girou o tablet, redimensionou a janela): remonta as duas cenas e remede tudo
  let faixa = [innerWidth >= 1024, vh() >= 640];
  addEventListener('resize', () => {
    clearTimeout(vit && vit._t);
    const t = setTimeout(() => {
      const f = [innerWidth >= 1024, vh() >= 640];
      if (f[0] !== faixa[0] || f[1] !== faixa[1]) { faixa = f; svc && svc._monta(); vit && vit._monta(); ScrollTrigger.refresh(); }
      else if (vit && vit.classList.contains('pin-on')) { vit._monta(); ScrollTrigger.refresh(); }
    }, 250);
    if (vit) vit._t = t;
  });

  // ---------- Lenis (rolagem suave) acoplado ao ticker do GSAP ----------
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // 22/12: cena presa (filme) chega INTEIRA — no ponto em que ela assenta (data-ancora ou data-assenta), não
  // 76px antes do começo (ali ainda é a cena anterior: "LYRA ONE" parecia voltar ao topo e o NEXUS chegava
  // com o globo ainda virando a linha de luz da LYRA). Seções em fluxo seguem parando abaixo do cabeçalho.
  const destino = el => {
    const st = el._st;
    if (st) {
      const f = parseFloat(el.dataset.ancora || el.dataset.assenta || 0) || 0;
      // o filme de destino já pede primeiro os quadros em volta do ponto de chegada (antes: do começo do filme,
      // e a cena chegava mostrando o quadro errado até o resto baixar)
      const fm = el._film;
      if (fm) { fm.near = true; fm.mira = f; fm.miraAte = performance.now() + 2500; fm.load(); }
      return Math.round(st.start + f * (st.end - st.start)) + 1;
    }
    const top = el.getBoundingClientRect().top + scrollY;
    if (el.classList.contains('pin-on')) return Math.round(top);
    return Math.round(top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0));
  };
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    const y = destino(el);
    lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: 'smooth' });
  }));

  // ---------- Sequência de quadros ----------
  // Rede: todos os quadros chegam como Blob comprimido (30–60 KB cada), do grosso ao fino.
  // RAM: só uma JANELA em volta do quadro atual fica decodificada (ImageBitmap);
  //      o resto é liberado (bitmap.close()). Um quadro 960×1704 decodificado ocupa ~6,5 MB.
  // Imagem: o quadro atual é misturado com o próximo pela fração da rolagem (parece vídeo).
  const DEEP = '#050c17';
  let canBitmap = 'createImageBitmap' in window;   // vira false se o navegador recusar (cai para <img>)
  class FrameFilm {
    constructor(section) {
      this.section = section;
      this.base = section.dataset.frames;
      this.canvas = section.querySelector('.film');
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.pos = 0; this.drawnPos = -1; this.dirty = true; this.near = false;
      // data-mistura="nao": sem misturar o quadro com o seguinte (LYRA: texto na tela em movimento virava fantasma)
      this.mistura = section.dataset.mistura !== 'nao';
      this.started = false; this.manifest = null; this.profile = null;
      this.blobs = []; this.req = new Uint8Array(0); this.bmps = new Map(); this.decoding = new Set();
      this.ready = fetch(this.base + 'manifest.json').then(r => r.json()).then(m => {
        this.manifest = m; this.pickProfile();
      });
      new ResizeObserver(() => this.resize()).observe(this.canvas);
      // visível: só a cena na tela desenha. near (±1 tela): decodifica/mantém a janela.
      new IntersectionObserver(es => { this.visible = es.some(e => e.isIntersecting); this.dirty = true; })
        .observe(section);
      new IntersectionObserver(es => {
        this.near = es.some(e => e.isIntersecting); this.dirty = true;
        if (!this.near) this.release();   // cena longe da tela: devolve toda a RAM decodificada (SKILL-28)
      }, { rootMargin: '100% 0px' }).observe(section);
    }
    // janela de residência: mobile 11 quadros × 960×1704×4 B ≈ 72 MB; desktop 17 × 1600×900×4 B ≈ 98 MB
    get radius() { return this.profileName === 'mobile' ? 5 : 8; }
    release() { for (const b of this.bmps.values()) b.close && b.close(); this.bmps.clear(); }
    pickProfile() {
      const m = this.manifest;
      const name = isPortrait() && m.mobile ? 'mobile' : (m.desktop ? 'desktop' : 'mobile');
      if (this.profileName === name) return;
      // troca de verdade (girou a tela) só quando já havia um perfil. Na 1ª escolha, a carga que já
      // está esperando o manifest segue sozinha: recarregar aqui criava uma 2ª carga que descartava
      // os 6 primeiros quadros pedidos pela 1ª (e eles nunca eram pedidos de novo).
      const trocou = !!this.profileName;
      this.profileName = name; this.profile = m[name];
      this.layout = null;
      for (const b of this.bmps.values()) b.close && b.close();
      this.bmps.clear(); this.decoding.clear();
      this.blobs = new Array(this.profile.count); this.req = new Uint8Array(this.profile.count); this.contig = 0;
      this.drawnPos = -1; this.dirty = true;
      if (this.started && trocou) { this.loadToken = null; this.load(); }   // girou a tela: troca o conjunto
    }
    url(i) {
      const p = this.profile;
      // ?v= versão do manifest: quadros regerados nunca se misturam com os do cache antigo
      // first: deslocamento do índice — permite uma cena reaproveitar quadros de outra pasta
      // (hoje nenhuma cena usa; o Contato deixou de reaproveitar frames/sobre/ quando o Sobre ficou sem foto)
      return this.base + p.path + String((p.first || 0) + i + 1).padStart(p.pad, '0') + '.' + p.ext + (p.version ? '?v=' + p.version : '');
    }
    // ordem "grosso → fino": a rolagem já funciona com poucos quadros e vai refinando
    order(n) {
      if (this.auto) return Array.from({ length: n }, (_, i) => i);   // filme automático: na ordem do filme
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
        const list = this.order(this.profile.count), token = {};
        this.loadToken = token;
        let next = 0, done = 0;
        const finished = () => { if (++done === list.length) { this.allLoaded = true; if (this.onDone) this.onDone(); } };
        // prioridade: se a pessoa pulou para o meio da cena, os quadros em volta do playhead vêm antes (SKILL-04)
        const urgent = () => {
          if (!this.near) return -1;
          const n = this.profile.count;
          // clique no menu: enquanto a rolagem viaja até a cena, a prioridade é o quadro de chegada
          const c = this.miraAte > performance.now() ? Math.round(this.mira * (n - 1)) : Math.floor(this.pos);
          for (let d = 0; d <= this.radius + 2; d++) {
            if (c + d < n && !this.req[c + d]) return c + d;
            if (c - d >= 0 && !this.req[c - d]) return c - d;
          }
          return -1;
        };
        const pump = () => {
          if (this.loadToken !== token) return;
          let i = urgent();
          if (i < 0) { while (next < list.length && this.req[list[next]]) next++; if (next >= list.length) return; i = list[next++]; }
          this.req[i] = 1;
          if (!this.t0rede) this.t0rede = performance.now();
          fetch(this.url(i)).then(r => r.ok ? r.blob() : null).then(b => {
            if (b) this.bytes = (this.bytes || 0) + b.size;
            if (this.loadToken !== token) return;
            if (b) { this.blobs[i] = b; this.dirty = true; while (this.contig < this.profile.count && this.blobs[this.contig]) this.contig++; }
            finished(); pump();
          }).catch(() => { finished(); pump(); });
        };
        for (let k = 0; k < 6; k++) pump();
      });
    }
    decode(i) {
      const blob = this.blobs[i];
      if (!blob || this.bmps.has(i) || this.decoding.has(i)) return;
      this.decoding.add(i);
      const set = this.profileName;
      const ok = bmp => {
        this.decoding.delete(i);
        if (set !== this.profileName) { bmp.close && bmp.close(); return; }
        this.bmps.set(i, bmp); this.dirty = true;
      };
      const viaImg = () => {
        const img = new Image(), u = URL.createObjectURL(blob);
        img.onload = () => { URL.revokeObjectURL(u); ok(img); };
        img.onerror = () => { URL.revokeObjectURL(u); this.decoding.delete(i); };
        img.src = u;
      };
      // sem ImageBitmap (ou se ele falhar) o filme continua, decodificando por <img>: nunca fica tela vazia
      if (canBitmap) createImageBitmap(blob).then(ok, () => { canBitmap = false; viaImg(); });
      else viaImg();
    }
    // mantém decodificada só a janela em volta do playhead; libera o resto
    keepWindow() {
      if (!this.profile) return;
      const c = Math.floor(this.pos), r = this.radius, n = this.profile.count;
      for (const [k, b] of this.bmps) if (k < c - r - 2 || k > c + r + 2) { b.close && b.close(); this.bmps.delete(k); }
      if (!this.near) return;
      for (let d = 0; d <= r && this.decoding.size < 3; d++) {
        if (c + d < n) this.decode(c + d);
        if (d && c - d >= 0 && this.decoding.size < 3) this.decode(c - d);
      }
    }
    setProgress(p) {
      if (!this.profile) return;
      // quadro = floor(progresso × (total − 1)); a fração mistura com o seguinte em SUB degraus fixos:
      // o canvas só redesenha quando muda de degrau (SKILL-02: nada de draw sem mudança)
      const SUB = 4;
      const pos = Math.round(Math.min(1, Math.max(0, p)) * (this.profile.count - 1) * SUB) / SUB;
      if (pos !== this.pos) { this.pos = pos; this.dirty = true; }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(this.canvas.clientWidth * dpr), h = Math.round(this.canvas.clientHeight * dpr);
      if (w && h && (w !== this.canvas.width || h !== this.canvas.height)) {
        this.canvas.width = w; this.canvas.height = h; this.layout = null; this.dirty = true; this.drawnPos = -1;
      }
      if (this.manifest) this.pickProfile();
    }
    // cover + object-position (focus), mas a caixa "safe" (rosto) nunca sai da tela:
    // se não couber, reduz a escala; se encostar na borda, desloca.
    place(iw, ih) {
      if (this.layout) return this.layout;
      const c = this.canvas, cw = c.width, ch = c.height, P = this.profile;
      const [fx, fy] = P.focus || [0.5, 0.5];
      let s = Math.max(cw / iw, ch / ih);
      const sb = P.safe;
      if (sb) {
        // o rosto (caixa safe) ocupa no máximo 84% da altura e 70% (deitado) / 88% (em pé) da largura: sempre há respiro
        const bw = (sb[2] - sb[0]) * iw, bh = (sb[3] - sb[1]) * ih;
        s = Math.min(s, (cw * (cw > ch ? 0.70 : 0.88)) / bw, (ch * 0.84) / bh);
      }
      const dw = iw * s, dh = ih * s;
      let dx = (cw - dw) * fx, dy = (ch - dh) * fy;
      if (sb) {
        const m = Math.min(cw, ch) * 0.02, mr = cw * 0.08;   // respiro de 8% à direita do rosto
        dx = Math.min(dx, cw - mr - sb[2] * dw); dx = Math.max(dx, m - sb[0] * dw);
        dy = Math.min(dy, ch - m - sb[3] * dh); dy = Math.max(dy, m - sb[1] * dh);
      }
      return (this.layout = { dx, dy, dw, dh, gap: dw < cw - 0.5 || dh < ch - 0.5 || dx > 0.5 || dy > 0.5 });
    }
    pick(i) {
      if (this.bmps.has(i)) return [i, this.bmps.get(i)];
      for (let d = 1; d <= this.radius + 2; d++) {      // pulou rápido: usa o vizinho mais próximo já pronto
        if (this.bmps.has(i - d)) return [i - d, this.bmps.get(i - d)];
        if (this.bmps.has(i + d)) return [i + d, this.bmps.get(i + d)];
      }
      return [-1, null];
    }
    draw() {
      if (!this.dirty || !this.profile || !this.visible) return;
      const i = Math.floor(this.pos), f = this.pos - i;
      const [ia, a] = this.pick(i);
      if (!a) return;
      const b = this.mistura && ia === i && f > 0.004 ? this.bmps.get(i + 1) : null;
      const ctx = this.ctx, L = this.place(a.width || a.naturalWidth, a.height || a.naturalHeight);
      if (L.gap) { ctx.fillStyle = DEEP; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); }
      ctx.globalAlpha = 1; ctx.drawImage(a, L.dx, L.dy, L.dw, L.dh);
      if (b) { ctx.globalAlpha = f; ctx.drawImage(b, L.dx, L.dy, L.dw, L.dh); ctx.globalAlpha = 1; }
      this.drawnPos = this.pos;
      // quando o quadro exato/seguinte terminar de decodificar, decode() marca dirty de novo
      this.dirty = false;
      if (!this.canvas.classList.contains('on')) this.canvas.classList.add('on');
    }
  }

  // ---------- Timelines pareadas por cena ----------
  const films = [];
  const AT = { in: 0.07, stagger: 0.018, out: 0.05 };

  document.querySelectorAll('[data-scene]').forEach(section => {
    const film = section.querySelector('.film') ? new FrameFilm(section) : null;
    section._film = film;
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    if (film) { film.tl = tl; films.push(film); }
    // HERO HÍBRIDO (data-autoplay): o filme toca SOZINHO em fps fixo e assenta no último quadro (sem loop).
    // A rolagem só pode adiantá-lo (se a pessoa rolar antes do fim, ele corre junto e entrega a cena
    // seguinte no quadro certo, sem corte). Saiu da cena e voltou ao topo: toca de novo.
    if (film && section.hasAttribute('data-autoplay')) film.auto = { t0: null, saiu: false, desde: performance.now() };
    // data-assenta: fração do filme onde o automático para (o resto, a passagem para a cena seguinte, é da rolagem)
    // data-textos="filme": os textos andam com o filme (senão, com a rolagem, como no hero)
    if (film && film.auto) { film.rest = parseFloat(section.dataset.assenta) || 1; film.textosFilme = section.dataset.textos === 'filme'; }
    // data-trava: o filme para nesse ponto e a seção seguinte sobe por cima dele (NEXUS: o fim do filme era
    // marinho liso e, até Serviços chegar ao alto, sobravam ~550px de tela vazia)
    if (film) film.trava = parseFloat(section.dataset.trava) || 1;
    const proxy = film && film.textosFilme ? gsap.timeline().set({}, {}, 1) : null;   // só mede a rolagem (suavizada)
    if (proxy) { tl.pause(); film.spSrc = proxy; }
    tl.set({}, {}, 1); // duração normalizada = 1 (progresso da rolagem)

    // .beat = bloco posicionado no palco; .item = bloco em fluxo (lista editorial). Mesma regra de tempo.
    section.querySelectorAll('.beat, .item').forEach(beat => {
      const lines = beat.querySelectorAll('.line > span');
      const tIn = beat.dataset.in, tOut = parseFloat(beat.dataset.out);
      if (tIn === undefined) {
        // sem data-in (hero, 22/12): o texto já está na 1ª pintura e não se esconde para "entrar" de novo
      } else if (tIn === 'intro') {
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
    // data-h="início,fim": trilho horizontal dirigido pela rolagem vertical (SKILL-31);
    // a distância é medida a cada refresh (nunca px chumbado)
    section.querySelectorAll('[data-h]').forEach(track => {
      const [a, b] = track.dataset.h.split(',').map(parseFloat);
      tl.fromTo(track, { x: 0 }, { x: () => Math.min(0, innerWidth - track.scrollWidth), duration: b - a, ease: 'none' }, a);
    });
    // data-fade="início,fim": elemento que aparece por opacidade (véu de limpeza, monograma, brilho)
    section.querySelectorAll('[data-fade]').forEach(el => {
      const [a, b] = el.dataset.fade.split(',').map(parseFloat);
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: b - a, ease: 'power1.inOut' }, a);
    });
    // data-sai="início,fim": sai por opacidade (Sobre: a foto dá lugar ao monograma na mesma caixa)
    section.querySelectorAll('[data-sai]').forEach(el => {
      const [a, b] = el.dataset.sai.split(',').map(parseFloat);
      tl.to(el, { autoAlpha: 0, duration: b - a, ease: 'power1.inOut' }, a);
    });
    // véu que só entra depois da emenda (cena que nasce do marinho liso da anterior)
    section.querySelectorAll('.scrim[data-in]').forEach(el =>
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.10 }, parseFloat(el.dataset.in)));
    // elementos que só saem de cena (dica "Role", véu no fim da cena que deságua no marinho)
    section.querySelectorAll('.cue[data-out], .scrim[data-out]').forEach(el =>
      tl.to(el, { autoAlpha: 0, duration: el.classList.contains('scrim') ? 0.12 : 0.03 }, parseFloat(el.dataset.out)));

    const chained = section.classList.contains('chain');
    if (!chained) section.classList.add('live');
    section._st = ScrollTrigger.create({
      // data-start: cena não encadeada pode começar o filme enquanto o palco ainda entra (sem trecho vazio)
      trigger: section, start: section.dataset.start || 'top top', end: 'bottom bottom',
      // só o trilho horizontal precisa remedir (largura muda); nas demais cenas isso desfaria o estado inicial das máscaras
      invalidateOnRefresh: !!section.querySelector('[data-h]'),
      // scrub suavizado: a timeline (texto + filme) persegue a rolagem com ~0,7 s de inércia
      animation: proxy || tl, scrub: 0.7,
      // cena encadeada: assume a tela exatamente quando a anterior chega ao último quadro
      onToggle: self => chained && section.classList.toggle('live', self.progress > 0 || self.isActive),
      onLeaveBack: () => chained && section.classList.remove('live'),
      onEnter: () => section.classList.add('live'),
      onRefresh: self => { if (chained) section.classList.toggle('live', self.progress > 0); },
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
        }, { rootMargin: prev.auto ? '0px 0px -15% 0px' : '50% 0px' }).observe(section);
        // depois do hero (filme automático): o topo desta cena já encosta na borda da tela ao abrir a página,
        // e "encostar" conta como visível. Só baixa quando a pessoa rola ~15% da tela (ou quando o hero termina).
      }
    }
  });

  // um único laço (ticker do GSAP, que também move o Lenis): playhead suavizado -> janela -> desenho
  // relógio do filme automático: 0..1 pelo tempo, ou 0 enquanto não pode tocar
  const autoProgress = (f, sp, now) => {
    const a = f.auto, P = f.profile;
    if (!P) return 0;
    if (sp >= 0.98 || f.visible === false) { a.saiu = true; a.t0 = null; return 0; }   // saiu: na volta, toca de novo
    const fim = f.rest * (P.count - 1);                                   // quadro de descanso do automático
    if (a.t0 === null) {
      // começa sozinho no topo assim que o 1º quadro está pronto e há 15 quadros seguidos baixados
      // (antes esperava TODOS: em rede real eram segundos de pôster parado, e um pedido preso travava tudo)
      const fpsI = +f.section.dataset[f.profileName === 'mobile' ? 'fpsM' : 'fpsD'] || 24;
      const rec = f.blobs.filter(Boolean).length, seg = (now - (f.t0rede || now)) / 1000;
      const taxa = seg > 0.3 && f.bytes ? f.bytes / seg : 0;                       // bytes/s medidos
      const falta = Math.max(0, Math.ceil(fim) + 1 - f.contig) * (f.bytes && rec ? f.bytes / rec : 30000);   // bytes que faltam até o descanso
      const chegaAntes = taxa > 0 && falta / taxa <= 0.85 * fim / fpsI;   // termina de baixar antes de o filme chegar lá
      const pronto = f.bmps.has(0) && (f.allLoaded || (f.contig >= Math.min(P.count, 15) && chegaAntes));
      if (pronto && sp < 0.03 && now - a.desde > 600 && f.section.classList.contains('live')) { a.t0 = now; a.last = now; a.tempo = 0; a.saiu = false; }
      else return 0;
    }
    const fps = +f.section.dataset[f.profileName === 'mobile' ? 'fpsM' : 'fpsD'] || 24;
    // relógio com buffer: só avança se o quadro seguinte já chegou (nunca pula, nunca trava)
    const dt = Math.min(0.1, (now - a.last) / 1000); a.last = now;
    const limite = Math.min(fim, f.allLoaded ? P.count - 1 : Math.max(0, f.contig - 1));
    a.tempo = Math.min(a.tempo + dt, limite / fps);   // avança até o limite e espera ali; no fim, para EXATAMENTE no último quadro
    return Math.min(a.tempo * fps, limite) / (P.count - 1);   // assenta no quadro de descanso
  };
  // painel de diagnóstico (?diag=1)
  let diagT = 0;
  const diagHero = now => {
    const f = films.find(x => x.auto); if (!f || now - diagT < 250) return; diagT = now;
    const P = f.profile, a = f.auto, n = P ? P.count : 0, rec = f.blobs.filter(Boolean).length;
    const estado = !P ? 'lendo manifest' : a.saiu ? 'saiu (toca de novo ao voltar ao topo)' : a.t0 === null ? 'esperando (quadros ' + f.contig + '/15 seguidos, 1º decodificado: ' + f.bmps.has(0) + ')'
      : f.pos >= f.rest * (n - 1) - 0.01 ? 'ASSENTOU no quadro ' + Math.round(f.rest * (n - 1) + 1) : 'TOCANDO';
    diag('modo: animado · perfil ' + f.profileName + '\nquadros recebidos ' + rec + '/' + n + ' · seguidos ' + f.contig + '\nfilme: ' + estado + ' · quadro ' + Math.floor(f.pos + 1) + '/' + n);
  };
  gsap.ticker.add(() => {
    const now = performance.now();
    for (const f of films) {
      const sp = (f.spSrc || f.tl).progress();
      const p = f.auto ? Math.max(sp, autoProgress(f, sp, now)) : sp;
      if (f.textosFilme) f.tl.progress(p);
      f.setProgress(Math.min(p, f.trava));
      f.keepWindow(); f.draw();
    }
    if (diag) diagHero(now);
  });
})();
