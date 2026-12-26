// PATINHAS & CIA — motor da história (molde Pip & Paw).
// 1) CONFIG única dos links de WhatsApp · 2) contadores da faixa · 3) a história guiada pela rolagem (GSAP + ScrollTrigger).
(() => {
  // ── 1. CONFIG: para virar o site de um pet shop real, troque só este bloco ──
  const CONFIG = {
    whatsapp: '5584991291566',   // número da PH Fernandes (demo da vitrine); no cliente, o número dele
    abertura: 'Olá, PH! Vi a demonstração do Pet Shop no seu site e quero um site assim.',
  };
  const linkWa = (rotulo) => 'https://wa.me/' + CONFIG.whatsapp + '?text=' +
    encodeURIComponent(CONFIG.abertura + ' (Toquei em: ' + rotulo + ')');
  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = linkWa(a.dataset.wa); });

  // ── 2. contadores: o número final já está no HTML; aqui só anima até ele ──
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calmo && 'IntersectionObserver' in window) {
    const fmt = (n, milhar) => (milhar ? Math.round(n).toLocaleString('pt-BR') : String(Math.round(n)));
    const conta = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, alvo = +el.dataset.alvo, de = el.dataset.de ? +el.dataset.de : 0, milhar = 'milhar' in el.dataset;
      const t0 = performance.now();
      const passo = (t) => {
        const k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(de + (alvo - de) * e, milhar);
        if (k < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo); conta.unobserve(el);
    }), { threshold: 0.6 });
    document.querySelectorAll('.conta').forEach((e) => conta.observe(e));
  }

  // ── 2b. cenas 3–5 prontas pra arte: o capítulo diz o nome da cena (data-cena) e o estado (data-arte).
  // "pendente" = nada aparece (sem placeholder). Com os arquivos …-m.webp / …-d.webp em assets/historia/,
  // data-arte="pronta" faz a figura nascer aqui — antes do modo estático/animado, então vale para os dois.
  document.querySelectorAll('.cap[data-arte="pronta"][data-cena]').forEach((cap) => {
    if (cap.querySelector(':scope > .cena')) return;
    const b = cap.dataset.cena, fig = document.createElement('figure'), pic = document.createElement('picture');
    const src = document.createElement('source'), img = document.createElement('img');
    fig.className = 'cena'; fig.setAttribute('aria-hidden', 'true'); pic.className = 'cena-fundo';
    src.media = '(orientation: landscape)'; src.srcset = b + '-d.webp'; src.width = 1600; src.height = 900;
    img.src = b + '-m.webp'; img.width = 900; img.height = 1600; img.alt = ''; img.loading = 'lazy';
    pic.append(src, img); fig.append(pic); cap.prepend(fig); cap.dataset.ator = 'embutido';
  });

  // ── 3. a história ──
  // Degradação graciosa: movimento reduzido, economia de dados, rede 2G, aparelho com pouca memória
  // ou GSAP que não carregou → fica o modo ESTÁTICO (cada capítulo com a própria cena parada).
  const rede = navigator.connection || {};
  const fraco = calmo || rede.saveData === true || /(^|-)2g$/.test(rede.effectiveType || '') ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2) || !window.gsap || !window.ScrollTrigger;
  if (fraco) return;
  gsap.registerPlugin(ScrollTrigger);

  const raiz = document.documentElement;
  const historia = document.querySelector('.historia');
  const caps = [...historia.querySelectorAll('.cap')];

  // PALCO: uma camada fixa (sticky) com a foto de cada capítulo. O protagonista vive DENTRO das fotos aprovadas
  // (âncora, pulo…). Capítulo com arte pendente roda limpo: fundo creme, sem foto e sem andaime.
  const palco = document.createElement('div');
  palco.className = 'palco'; palco.setAttribute('aria-hidden', 'true');
  const fundos = caps.map((cap, i) => {
    const orig = cap.querySelector('.cena-fundo');
    const pic = orig ? orig.cloneNode(true) : document.createElement('div');
    pic.className = 'palco-fundo' + (orig ? '' : ' vazio'); pic.dataset.cap = i + 1;
    const img = pic.querySelector('img');
    if (img) {
      img.removeAttribute('loading'); img.removeAttribute('fetchpriority');
      if (i > 0) {   // poster-first: só a cena 1 vem na primeira pintura; as outras esperam a vez
        pic.querySelectorAll('source').forEach((s) => { s.dataset.srcset = s.getAttribute('srcset'); s.removeAttribute('srcset'); });
        img.dataset.src = img.getAttribute('src'); img.removeAttribute('src');
      }
    }
    // cenas 3–5 (arte "pronta"): mesmo enquadramento das cenas 1–2, e o creme do fundo medido na borda
    // da própria foto quando ela carrega (topo · meio · base) — a foto encosta no fundo sem emenda, sem ajuste manual
    if (img && cap.dataset.arte === 'pronta') {
      pic.classList.add('pronta');
      img.addEventListener('load', () => { try {
        const c = document.createElement('canvas'); c.width = 1; c.height = 3;
        const x = c.getContext('2d', { willReadFrequently: true });
        const w = img.naturalWidth, h = img.naturalHeight, faixa = Math.max(2, Math.round(w * 0.03));
        [0, 0.5, 1].forEach((k, j) => x.drawImage(img, 0, Math.min(h - 8, Math.round(h * k)), faixa, 8, 0, j, 1, 1));
        const d = x.getImageData(0, 0, 1, 3).data, cor = (j) => 'rgb(' + d[j * 4] + ',' + d[j * 4 + 1] + ',' + d[j * 4 + 2] + ')';
        pic.style.background = 'linear-gradient(' + cor(0) + ', ' + cor(1) + ' 50%, ' + cor(2) + ')';
      } catch (e) { /* sem medir: fica o creme padrão */ } }, { once: true });
    }
    palco.appendChild(pic); return pic;
  });
  historia.prepend(palco);
  raiz.classList.add('anima');

  const carregados = new Set([0]);
  const carregar = (i) => {
    if (i < 0 || i >= caps.length || carregados.has(i)) return;
    carregados.add(i);
    fundos[i].querySelectorAll('source[data-srcset]').forEach((s) => { s.srcset = s.dataset.srcset; });
    const img = fundos[i].querySelector('img'); if (img && img.dataset.src) img.src = img.dataset.src;
  };

  let ativo = 0;
  const ativar = (i) => {
    ativo = i; carregar(i); carregar(i + 1);
    fundos.forEach((f, k) => f.classList.toggle('on', k === i));
    palco.dataset.cap = i + 1;
  };
  ativar(0);
  caps.forEach((cap, i) => ScrollTrigger.create({
    trigger: cap, start: 'top 55%', end: 'bottom 55%',
    onToggle: (s) => { if (s.isActive) ativar(i); },
  }));

  // O FILHOTE NUNCA FICA ATRÁS DE TEXTO (26/12): nos capítulos cuja foto traz o cachorro (data-pe = fração da foto
  // onde fica a pata mais baixa), a legenda e a própria foto se apagam pela GEOMETRIA — antes de qualquer texto ou
  // cartão chegar ao pé do cachorro, em qualquer altura de tela e velocidade de rolagem.
  // SKILL-19: nada de medir a página dentro do laço — as posições são medidas UMA vez (carga, resize, refresh do
  // ScrollTrigger) e a rolagem só soma o scrollY. A foto do palco é fixa (sticky), então o pé do cachorro não muda.
  const vigias = caps.map((cap, i) => cap.dataset.pe ? {
    i, leg: cap.querySelector(':scope > .cap-legenda'), card: cap.querySelector(':scope > .faixa, :scope > .painel') } : null)
    .filter((v) => v && (v.leg || v.card));
  const medirVigias = () => vigias.forEach((v) => {
    const img = fundos[v.i].querySelector('img');
    v.ativo = getComputedStyle(fundos[v.i]).visibility !== 'hidden' && !!(img && img.naturalWidth);
    if (!v.ativo) { if (v.leg) v.leg.style.opacity = ''; return; }              // cena em fluxo (em pé): nada a apagar
    const r = img.getBoundingClientRect(), s = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const dh = img.naturalHeight * s; v.pe = r.top + (r.height - dh) + (+caps[v.i].dataset.pe || 1) * dh;
    v.legTopo = v.leg ? v.leg.getBoundingClientRect().top + scrollY : null;
    v.cardTopo = v.card ? v.card.getBoundingClientRect().top + scrollY : null;
  });
  const vigiar = () => vigias.forEach((v) => {
    if (!v.ativo) return;
    if (v.leg) v.leg.style.opacity = Math.max(0, Math.min(1, (v.legTopo - scrollY - (v.pe + 10)) / 50)).toFixed(3);
    if (v.card) fundos[v.i].style.setProperty('--veu', Math.max(0, Math.min(1, (v.cardTopo - scrollY - (v.pe + 10)) / 90)).toFixed(3));
  });
  if (vigias.length) {
    const remedir = () => { medirVigias(); vigiar(); };
    ScrollTrigger.addEventListener('refresh', remedir);
    vigias.forEach((v) => { const img = fundos[v.i].querySelector('img'); if (img) img.addEventListener('load', remedir); });
    addEventListener('scroll', vigiar, { passive: true });
    remedir();
  }
  // as outras legendas (capítulos sem foto): só vivem na parte de baixo da tela
  caps.forEach((cap) => {
    if (cap.dataset.pe) return;
    const leg = cap.querySelector(':scope > .cap-legenda'); if (!leg) return;
    gsap.fromTo(leg, { opacity: 1 }, { opacity: 0, ease: 'none',
      scrollTrigger: { trigger: leg, start: 'bottom 80%', end: 'bottom 64%', scrub: true } });
  });

  // PALCO LIMPO: quando os cartões de um capítulo com foto sobem, a foto sai antes (nenhum cartão desliza
  // por cima do cachorro); volta quando a pessoa rola de volta.
  caps.forEach((cap, i) => {
    if (cap.dataset.ator !== 'embutido') return;
    if (i >= 2) {   // capítulos 3+: a foto também ENTRA presa à rolagem — só acende depois que o último cartão
      fundos[i].style.setProperty('--entra', '0');   // do capítulo anterior saiu do alto da tela (topo do capítulo de 7% → −15%: o cartão já sumiu atrás do cabeçalho)
      ScrollTrigger.create({ trigger: cap, start: 'top 7%', end: 'top -15%',
        onUpdate: (s) => fundos[i].style.setProperty('--entra', s.progress.toFixed(3)),
        onLeaveBack: () => fundos[i].style.setProperty('--entra', '0'), onLeave: () => fundos[i].style.setProperty('--entra', '1') });
    }
    const primeiro = cap.querySelector(':scope > .faixa, :scope > .painel'); if (!primeiro) return;
    // a FOTO do capítulo apaga presa à rolagem (cartão a 92% → 76% da tela), em qualquer velocidade — sem transição
    // de relógio que deixe o cartão passar por cima; e só a foto DESTE capítulo (a do seguinte nasce inteira)
    // (a foto apaga pela geometria: ver vigiar() acima)
    ScrollTrigger.create({ trigger: primeiro, start: 'top 92%',
      onEnter: () => palco.classList.add('limpo'), onLeaveBack: () => palco.classList.remove('limpo') });
    ScrollTrigger.create({ trigger: cap, start: 'top 55%',
      // só reacende se os cartões do capítulo ainda estão lá embaixo (no modo filme o capítulo 2 começa NO cartão)
      onEnter: () => { if (primeiro.getBoundingClientRect().top > innerHeight * 0.92) palco.classList.remove('limpo'); },
      onLeaveBack: () => {} });
  });

  // HERO: a cabeça nasce inteira, acima do selo e do título. Em pé, a foto (âncora) sobe — e, se a tela for baixa,
  // encolhe — até a faixa "borboleta → focinho" (data-cabeca, fração da altura da foto) caber entre o topo e o
  // texto do hero. Ao rolar, volta suave ao enquadramento cheio (cachorro inteiro com as 4 patas).
  const cap1 = caps[0], heroTexto = cap1.querySelector('.hero-texto');
  const [cabIni, cabFim] = (cap1.dataset.cabeca || '0 0').split(' ').map(Number);
  let heroi = { ty: 0, s: 1, oy: 0 };
  const caixaFoto = () => {   // a área onde a foto é desenhada (entre o topo e a faixa do botão)
    const img = fundos[0].querySelector('img'); if (!img) return null;
    const r = img.getBoundingClientRect(); const nw = img.naturalWidth || 1152, nh = img.naturalHeight || 2048;
    const s = Math.min(r.width / nw, r.height / nh); return { box: r, dw: nw * s, dh: nh * s };
  };
  const medirHeroi = () => {
    heroi = { ty: 0, s: 1, oy: 0 };
    { const c0 = caixaFoto(); palco.classList.toggle('foto-estreita', innerHeight > innerWidth && !!c0 && c0.dw < c0.box.width - 2); }
    if (innerWidth > innerHeight || !cabFim) return;
    const c = caixaFoto(); if (!c) return;
    const topoNav = document.querySelector('.topo').getBoundingClientRect().bottom;
    const textoTopo = heroTexto.getBoundingClientRect().top + scrollY;          // posição do hero no topo da página
    const oy = (c.box.height - c.dh) + cabIni * c.dh;                             // borboleta (no sistema da foto)
    const faixa = (cabFim - cabIni) * c.dh, cabe = (textoTopo - 10) - (topoNav + 6);
    const s = Math.min(1, cabe / faixa);
    const fimCabeca = c.box.top + scrollY + (c.box.height - c.dh) + cabFim * c.dh;
    if (fimCabeca <= textoTopo - 10) return;                                      // já cabe: nada a mexer (a foto ainda sobe junto com o texto)
    heroi = { ty: (topoNav + 6) - (c.box.top + scrollY + oy), s, oy };
  };
  const aplicarHeroi = () => {
    palco.style.setProperty('--heroi-oy', heroi.oy + 'px');
    if (innerHeight > innerWidth) {
      // EM PÉ: a foto do hero está no FLUXO da página (CSS, acima do texto) — aqui não há nada a mover
      palco.style.setProperty('--heroi-ty', '0px'); palco.style.setProperty('--heroi-s', '1');
      palco.classList.remove('heroi-encolhido');
      return;
    }
    const alcance = Math.max(1, heroTexto.offsetHeight);
    const k = Math.max(0, 1 - scrollY / alcance);                                 // 1 no topo da página → 0 quando o texto saiu
    palco.style.setProperty('--heroi-ty', (heroi.ty * k) + 'px');
    palco.style.setProperty('--heroi-s', String(1 - (1 - heroi.s) * k));
    palco.classList.toggle('heroi-encolhido', heroi.s < 0.985 && k > 0.02);
  };
  const primeiraFoto = fundos[0].querySelector('img');
  const prepararHeroi = () => { medirHeroi(); aplicarHeroi(); };
  if (primeiraFoto && !primeiraFoto.complete) primeiraFoto.addEventListener('load', prepararHeroi, { once: true });
  prepararHeroi(); addEventListener('resize', prepararHeroi); addEventListener('scroll', aplicarHeroi, { passive: true });
  // a fonte do título chega depois e muda a altura do hero: remede sempre que o bloco mudar de tamanho
  if ('ResizeObserver' in window) new ResizeObserver(() => prepararHeroi()).observe(heroTexto);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(prepararHeroi);

  // O FILHOTE (técnica aprovada em 26/12 — padrão imageSequence() do GreenSock):
  // quadros recortados no verde-chroma (WebP com alfa, assets/ator/), desenhados num canvas PEQUENO dentro do palco
  // fixo (sticky) de cada capítulo 3–5. Uma timeline por palco amarra a rolagem a duas coisas ao mesmo tempo:
  // QUAL quadro mostrar e ONDE o filhote está na tela (data-caminho = de/até, em fração da largura da tela).
  // O palco é camada própria: só a cena (o fundo creme da página) e, no alto, a legenda — nenhum cartão passa por ele.
  const pistasAtor = [...historia.querySelectorAll('.ator-pista')];
  const MANIFESTO_ATOR = 'assets/ator/manifest.json';
  if (pistasAtor.length) fetch(MANIFESTO_ATOR, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((m) => {
    if (!m || !m.count) return;                                                     // sem quadros: fica o filhote parado do HTML
    const base = MANIFESTO_ATOR.replace(/manifest\.json$/, '');
    const urls = Array.from({ length: m.count }, (_, i) =>
      base + m.path + String(i + 1).padStart(m.pad || 4, '0') + '.' + (m.ext || 'webp') + (m.version ? '?v=' + m.version : ''));
    // os quadros são leves (~20–30 KB): baixa todos uma vez e compartilha entre os palcos; o 1º pinta antes
    // (sem loading="lazy": imagem fora da página com lazy nunca carrega) — o 1º quadro pede prioridade, os outros vêm atrás
    const quadros = urls.map((u, i) => { const im = new Image(); im.decoding = 'async'; if (!i) im.fetchPriority = 'high'; im.src = u; return im; });
    const umPasso = m.count < 3;                                                    // até 2 poses: o "passo" também tem um balanço curto do corpo

    pistasAtor.forEach((pista) => {
      const ator = pista.querySelector('.ator'), img = ator.querySelector('.ator-img');
      const tela = document.createElement('canvas'); tela.className = 'ator-tela';
      tela.width = m.width; tela.height = m.height; img.replaceWith(tela);
      const ctx = tela.getContext('2d');
      const [de, ate] = (pista.dataset.caminho || '-0.35 0.5').split(' ').map(Number);
      // imageSequence(): o playhead.frame anda com a rolagem; só redesenha quando o quadro muda
      const playhead = { frame: 0 }; let atual = -1;
      const pintar = () => {
        const f = Math.min(m.count - 1, Math.max(0, Math.round(playhead.frame)));
        const q = quadros[f]; if (!q.complete || !q.naturalWidth) { q.addEventListener('load', pintar, { once: true }); return; }
        if (f === atual) return; atual = f;
        ctx.clearRect(0, 0, tela.width, tela.height); ctx.drawImage(q, 0, 0, tela.width, tela.height);
      };
      // posição: o CENTRO do filhote vai de "de" até "ate" (fração da largura da tela)
      const xDe = () => de * innerWidth - ator.offsetWidth / 2, xAte = () => ate * innerWidth - ator.offsetWidth / 2;
      const tl = gsap.timeline({ defaults: { ease: 'none' },
        scrollTrigger: { trigger: pista, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true } });
      tl.fromTo(ator, { x: xDe }, { x: xAte, duration: 1 }, 0);
      if (m.ciclo && m.count > 1) {
        // POSES DO PASSO (poucas imagens): a rolagem alterna as poses a cada meio passo enquanto ele anda
        const trocas = Math.max(6, Math.round(Math.abs(ate - de) * 14)), k = { v: 0 };
        tl.to(k, { v: 1, duration: 1, onUpdate: () => { playhead.frame = Math.floor(k.v * trocas) % m.count; pintar(); } }, 0);
      } else {
        tl.to(playhead, { frame: m.count - 1, duration: 1, onUpdate: pintar }, 0);   // clipe: do 1º ao último quadro
      }
      if (umPasso) {   // uma pose só: o corpo sobe e desce de leve a cada "passo" e a sombra acompanha (some quando chegam os quadros)
        const passos = Math.max(4, Math.round(Math.abs(ate - de) * 9));
        const passo = { k: 0 };
        tl.to(passo, { k: 1, duration: 1, onUpdate: () => {
          ator.style.setProperty('--passo', Math.abs(Math.sin(passo.k * passos * Math.PI)).toFixed(3));
        } }, 0);
      }
      pintar();
    });
  }).catch(() => {});
})();

