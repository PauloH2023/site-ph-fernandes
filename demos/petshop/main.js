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
  const tela = document.createElement('canvas'); tela.className = 'palco-filme';
  const veu = document.createElement('div'); veu.className = 'palco-veu'; veu.appendChild(tela); palco.appendChild(veu);   // véu: o filme apaga junto com a rolagem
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

  // a legenda de cada capítulo só vive na parte de baixo da tela: some antes de subir até o protagonista
  caps.forEach((cap) => {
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
    const f = fundos[i], veuFoto = (v) => f.style.setProperty('--veu', v);
    ScrollTrigger.create({ trigger: primeiro, start: 'top 92%', end: 'top 76%',
      onUpdate: (s) => veuFoto((1 - s.progress).toFixed(3)), onLeaveBack: () => veuFoto('1'), onLeave: () => veuFoto('0') });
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
    if (fimCabeca <= textoTopo - 10) return;                                      // já cabe: nada a mexer
    heroi = { ty: (topoNav + 6) - (c.box.top + scrollY + oy), s, oy };
  };
  const aplicarHeroi = () => {
    const alcance = Math.max(1, heroTexto.offsetHeight);
    const k = Math.max(0, 1 - scrollY / alcance);                                 // 1 no topo da página → 0 quando o texto saiu
    palco.style.setProperty('--heroi-oy', heroi.oy + 'px');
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

  // FILMES amarrados na rolagem (SKILL-02 · 04 · 28). Um motor só, duas trilhas:
  //  • 1→2: a pista entre o hero e o capítulo 2 (assets/filme-1-2/) — olha → brinca → senta
  //  • 3–5: uma pista no começo de cada capítulo 3, 4 e 5 (assets/filme-3-5/), cada uma toca o SEU trecho do
  //    manifest ("trechos": {"3": [1, 31], …}) — rodada 6: pulo → pratinho → caminha. Liga sozinho quando o manifest tiver count > 0.
  // Sem manifest ou com count 0: nada muda para o visitante (as pistas nem ocupam espaço).
  // "PC" = tela larga com mouse (decidido uma vez ao abrir: não troca de pasta no meio da visita)
  const NO_PC = matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches, LARGURA_PC = 720;
  const montarFilme = ({ pistas, manifesto, tela, veu, aoPronto, cedo }) => fetch(manifesto, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null)).then((m) => {
    if (!m || !m.count || !pistas.length) return;
    // PC (tela larga + mouse) carrega a pasta desktop (d/, 720×1280) quando o manifest tiver; celular e tablet: m/
    const base = manifesto.replace(/manifest\.json$/, ''), P = (NO_PC && m.desktop) || m.mobile, n = m.count;
    const url = (i) => base + P.path + String(i + 1).padStart(m.pad || 4, '0') + '.' + (m.ext || 'webp') + (m.version ? '?v=' + m.version : '');
    // o trecho de cada pista (quadros contados a partir de 1 no manifest); sem "trechos" = o filme inteiro
    const trechos = pistas.map((p) => { const t = m.trechos && m.trechos[p.dataset.trecho];
      return t ? [Math.max(0, t[0] - 1), Math.min(n - 1, t[1] - 1)] : [0, n - 1]; });
    // Memória (SKILL-28): guardamos só os arquivos comprimidos e mantemos abertos (decodificados) só os da
    // vizinhança, adiantados no sentido da rolagem: FRENTE à frente + ATRAS atrás + o atual (12 quadros).
    const FRENTE = 8, ATRAS = 3, blobs = new Array(n), abertos = new Map(), abrindo = new Set();
    let pronto = false, alvo = trechos[0][0], desenhado = -1, sentido = 1;
    const ctx = tela.getContext('2d');
    const borda = document.createElement('canvas'), bctx = borda.getContext('2d');
    const esticar = (q, sx, sy, sw, sh, bw, bh, x, y, w, h) => {
      borda.width = bw; borda.height = bh; bctx.drawImage(q, sx, sy, sw, sh, 0, 0, bw, bh);
      ctx.imageSmoothingEnabled = true; ctx.drawImage(borda, 0, 0, bw, bh, x, y, w, h);
    };
    const soltar = (b) => { if (b && b.close) b.close(); };
    const naJanela = (i) => { const d = (i - Math.round(alvo)) * sentido; return d >= -ATRAS && d <= FRENTE; };
    const abrir = (i) => {
      if (i < 0 || i >= n || !blobs[i] || abertos.has(i) || abrindo.has(i)) return;
      abrindo.add(i);
      const p = self.createImageBitmap ? createImageBitmap(blobs[i]) : new Promise((ok, falha) => {
        const im = new Image(), u = URL.createObjectURL(blobs[i]);
        im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = falha; im.src = u; });
      p.then((b) => { abrindo.delete(i);
        if (!naJanela(i)) return soltar(b);                                      // o leitor já passou: nem guarda
        abertos.set(i, b);
        if (!pronto) { pronto = true; aoPronto(); ScrollTrigger.refresh(); }     // só troca pelo filme com quadro pronto
        desenhar(); bomba(); }).catch(() => { abrindo.delete(i); bomba(); });
    };
    // Decodificação com fila curta: no máximo 3 abrindo ao mesmo tempo, sempre o mais perto do alvo primeiro.
    // (Sem isso, numa rolagem rápida dezenas de quadros já inúteis entopem o decodificador e o certo chega atrasado.)
    const bomba = () => {
      const c = Math.round(alvo);
      for (let d = 0; d <= FRENTE && abrindo.size < 3; d++) {
        abrir(c + d * sentido); if (d && d <= ATRAS && abrindo.size < 3) abrir(c - d * sentido);
      }
    };
    const janela = () => {
      for (const [i, b] of abertos) if (!naJanela(i)) { soltar(b); abertos.delete(i); }
      bomba();
    };
    const desenhar = () => {
      const c = Math.round(alvo); let i = -1;                                     // o quadro aberto mais perto do alvo
      for (let d = 0; d <= n && i < 0; d++) { if (abertos.has(c - d)) i = c - d; else if (abertos.has(c + d)) i = c + d; }
      const q = abertos.get(i); if (!q) return;
      const dpr = Math.min(2, devicePixelRatio || 1), w = tela.clientWidth, h = tela.clientHeight;
      if (!w || !h) return;                                                       // ainda sem caixa (antes do layout)
      const mudouTamanho = tela.width !== Math.round(w * dpr) || tela.height !== Math.round(h * dpr);
      if (mudouTamanho) { tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr); }
      else if (i === desenhado) return;
      desenhado = i; tela.dataset.q = i + 1;                                     // nº do quadro na tela (QA)
      // no PC o filme não passa de 720px de largura (o tamanho do quadro d/): maior que isso a imagem esticaria;
      // a sobra fica com a borda esticada do próprio quadro, como hoje
      const s = Math.min(tela.width / q.width, tela.height / q.height, NO_PC ? (LARGURA_PC * dpr) / q.width : Infinity),
        dw = q.width * s, dh = q.height * s;
      const dx = innerWidth > innerHeight ? tela.width - dw : (tela.width - dw) / 2;   // deitado: à direita, como as fotos
      const dy = tela.height - dh;
      ctx.clearRect(0, 0, tela.width, tela.height); ctx.drawImage(q, dx, dy, dw, dh);
      // quadro recortado (manifest "alpha": true): a sobra fica transparente e a página aparece por trás —
      // esticar a borda de um recorte transformaria qualquer fiapo da beirada numa faixa na tela inteira
      if (m.alpha) return;
      // sobra da tela: a borda do próprio quadro reduzida a 16 tons e esticada → degradê liso, sem faixa nem listra
      if (dy > 0) esticar(q, 0, 2, q.width, 10, 16, 1, dx, 0, dw, dy + 1);
      if (dx > 0) esticar(q, 2, 0, 10, q.height, 1, 16, 0, 0, dx + 1, tela.height);
      if (dx + dw < tela.width) esticar(q, q.width - 12, 0, 10, q.height, 1, 16, dx + dw - 1, 0, tela.width - dx - dw + 1, tela.height);
    };
    const baixar = (i) => fetch(url(i)).then((r) => (r.ok ? r.blob() : null))
      .then((b) => { if (b) { blobs[i] = b; if (naJanela(i)) bomba(); } }).catch(() => {});
    // poster-first: o 1º quadro da trilha pinta antes; o resto chega em sequência, sem disputar com a primeira tela
    const comecar = () => baixar(alvo).then(() => {
      if (!blobs[alvo]) return;                                                    // sem o 1º quadro: fica como hoje (degradação)
      // resto: 6 por vez, do grosso pro fino (1 a cada 8, depois 4, 2, 1) — em qualquer ponto da rolagem há um quadro perto
      const fila = [n - 1], visto = new Set([alvo, n - 1]);                        // o último (onde o filme assenta) logo cedo
      for (const passo of [8, 4, 2, 1]) for (let i = 0; i < n; i += passo) if (!visto.has(i)) { visto.add(i); fila.push(i); }
      const operario = async () => { while (fila.length) await baixar(fila.shift()); };
      for (let k = 0; k < 6; k++) operario();
    });
    if (cedo) comecar();
    else ScrollTrigger.create({ trigger: pistas[0], start: 'top 300%', once: true, onEnter: comecar });   // SKILL-04: só perto da cena
    // cada pista toca o seu trecho enquanto encosta no topo; a pista mais adiante já iniciada manda no quadro
    const prog = pistas.map(() => 0);
    const mirar = () => {
      let k = 0; for (let j = 0; j < pistas.length; j++) if (prog[j] > 0) k = j;
      const [a, b] = trechos[k], novo = a + prog[k] * (b - a);
      if (novo !== alvo) sentido = novo > alvo ? 1 : -1;
      alvo = novo; janela(); if (pronto) desenhar();
    };
    // VÉU preso à rolagem: o filme só aparece onde a pista dele vale — acende quando a pista chega ao alto
    // (a 1ª pista do 1→2 já nasce acesa) e apaga quando o 1º cartão depois dela sobe (92% → 76% da tela),
    // antes de chegar ao pé do cachorro — em qualquer velocidade de rolagem, sem depender de transição
    const entra = pistas.map((p, j) => (j === 0 && cedo ? 1 : 0)), sai = pistas.map(() => 1);
    const pintarVeu = () => { veu.style.opacity = Math.max(...pistas.map((_, j) => entra[j] * sai[j])).toFixed(3); };
    pistas.forEach((pista, j) => {
      ScrollTrigger.create({ trigger: pista, start: 'top top', end: 'bottom bottom',
        onUpdate: (s) => { prog[j] = s.progress; mirar(); } });
      if (!(j === 0 && cedo)) ScrollTrigger.create({ trigger: pista, start: 'top 7%', end: 'top -15%',
        onUpdate: (s) => { entra[j] = s.progress; pintarVeu(); },
        onLeaveBack: () => { entra[j] = 0; pintarVeu(); }, onLeave: () => { entra[j] = 1; pintarVeu(); } });
      // o fechamento (cap. 5) NÃO apaga o filme: o cachorro pousado fica até o fim, acima do degradê creme do fechamento
      const cartao = [...historia.querySelectorAll('.faixa, .painel')].find((c) => pista.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (cartao) ScrollTrigger.create({ trigger: cartao, start: 'top 92%', end: 'top 76%',
        onUpdate: (s) => { sai[j] = 1 - s.progress; pintarVeu(); },
        onLeaveBack: () => { sai[j] = 1; pintarVeu(); }, onLeave: () => { sai[j] = 0; pintarVeu(); } });
    });
    pintarVeu();
    addEventListener('resize', () => { desenhado = -1; desenhar(); });
  }).catch(() => {});

  // trilha 1→2 (a de sempre): toca logo depois do hero
  const pista12 = historia.querySelector('.pista-filme:not([data-trecho])');
  if (pista12) montarFilme({ pistas: [pista12], manifesto: pista12.dataset.filme, tela, veu, cedo: true,
    aoPronto: () => raiz.classList.add('filme') });
  // trilha 3–5 (continuação do arco): capítulos 3, 4 e 5 viram "filme" só quando os quadros existem
  const pistas35 = [...historia.querySelectorAll('.pista-filme[data-trecho]')];
  if (pistas35.length) {
    const tela35 = document.createElement('canvas'); tela35.className = 'palco-filme-cont';
    const veu35 = document.createElement('div'); veu35.className = 'palco-veu'; veu35.style.opacity = '0';
    veu35.appendChild(tela35); palco.appendChild(veu35);
    montarFilme({ pistas: pistas35, manifesto: pistas35[0].dataset.filme, tela: tela35, veu: veu35, cedo: false,
      aoPronto: () => { pistas35.forEach((p) => { p.closest('.cap').dataset.arte = 'filme'; }); raiz.classList.add('filme-cont'); } });
  }
})();

