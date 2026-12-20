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

  // ── 3. a história ──
  // Degradação graciosa: movimento reduzido, economia de dados, rede 2G, aparelho com pouca memória
  // ou GSAP que não carregou → fica o modo ESTÁTICO (cada capítulo com a própria cena parada).
  const rede = navigator.connection || {};
  const fraco = calmo || rede.saveData === true || /(^|-)2g$/.test(rede.effectiveType || '') ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2) || !window.gsap || !window.ScrollTrigger;
  if (fraco) return;
  gsap.registerPlugin(ScrollTrigger);

  const historia = document.querySelector('.historia');
  const caps = [...historia.querySelectorAll('.cap')];

  // PALCO: as 5 cenas empilhadas + o protagonista (uma pose por capítulo) + a borboleta.
  // Os arquivos são os mesmos dos slots do HTML — trocar a arte final continua sendo só trocar o arquivo.
  const palco = document.createElement('div');
  palco.className = 'palco'; palco.setAttribute('aria-hidden', 'true');
  const fundos = [], poses = [];
  const ator = document.createElement('div'); ator.className = 'palco-ator';
  caps.forEach((cap, i) => {
    const pic = cap.querySelector('.cena-fundo').cloneNode(true);
    pic.className = 'palco-fundo'; pic.dataset.cap = i + 1;
    const img = pic.querySelector('img'); img.removeAttribute('loading'); img.removeAttribute('fetchpriority');
    // capítulo com o protagonista embutido na foto (âncora): sem pose solta
    const orig = cap.querySelector('.cena .ator');
    const pose = orig ? orig.cloneNode() : document.createElement('img'); pose.className = ''; pose.alt = ''; pose.removeAttribute('loading');
    if (i > 0) {   // poster-first: só a cena 1 vem na primeira pintura; as outras esperam a vez
      pic.querySelectorAll('source').forEach((s) => { s.dataset.srcset = s.getAttribute('srcset'); s.removeAttribute('srcset'); });
      img.dataset.src = img.getAttribute('src'); img.removeAttribute('src');
      if (pose.getAttribute('src')) { pose.dataset.src = pose.getAttribute('src'); pose.removeAttribute('src'); }
    }
    fundos.push(pic); poses.push(pose); palco.appendChild(pic); ator.appendChild(pose);
  });
  const borb = document.createElement('div'); borb.className = 'palco-borb';
  const borbImg = historia.querySelector('.cena .borboleta').cloneNode(); borbImg.className = ''; borbImg.removeAttribute('loading');
  borb.appendChild(borbImg); palco.append(ator, borb);
  historia.prepend(palco);
  document.documentElement.classList.add('anima');

  const carregados = new Set([0]);
  const carregar = (i) => {
    if (i < 0 || i >= caps.length || carregados.has(i)) return;
    carregados.add(i);
    fundos[i].querySelectorAll('source[data-srcset]').forEach((s) => { s.srcset = s.dataset.srcset; });
    const img = fundos[i].querySelector('img'); if (img.dataset.src) img.src = img.dataset.src;
    if (poses[i].dataset.src) poses[i].src = poses[i].dataset.src;
  };

  // Caminho do protagonista: centro (x, y em % do palco) e escala, no início e no fim de cada capítulo.
  // retrato = tela-mestra; deitado = texto à esquerda, protagonista livre à direita.
  const ROTA = {
    retrato: [[[50, 28, 1], [50, 26, .92]], [[28, 30, .78], [74, 26, .78]], [[38, 32, .85], [56, 30, .85]], [[62, 30, .85], [42, 30, .85]], [[50, 34, 1], [50, 38, 1.04]]],
    deitado: [[[74, 52, 1], [74, 48, .95]], [[62, 48, .8], [88, 42, .8]], [[72, 50, .85], [80, 48, .85]], [[82, 50, .85], [70, 50, .85]], [[76, 52, 1], [76, 56, 1.04]]],
  };
  // onde a borboleta pousa (capítulo 3: na prateleira; capítulo 5: no focinho do cachorro deitado)
  const POUSO = { retrato: [72, 15], deitado: [90, 22] };

  let W = 0, H = 0, deitado = false, tam = 300;
  const medir = () => {
    W = palco.clientWidth; H = palco.clientHeight; deitado = W > H;
    tam = Math.min(deitado ? W * .30 : W * .56, deitado ? H * .54 : H * .36, 340);
    palco.style.setProperty('--ator', tam + 'px');
  };
  medir(); addEventListener('resize', medir);

  let ativo = 0, t = 0;
  const ativar = (i) => {
    ativo = i; carregar(i); carregar(i + 1);
    fundos.forEach((f, k) => f.classList.toggle('on', k === i));
    palco.classList.toggle('embutido', caps[i].dataset.ator === 'embutido');   // a foto já traz o cachorro e a borboleta
    poses.forEach((p, k) => p.classList.toggle('on', k === i));
  };
  ativar(0);
  caps.forEach((cap, i) => ScrollTrigger.create({
    trigger: cap, start: 'top 55%', end: 'bottom 55%',
    onToggle: (s) => { if (s.isActive) ativar(i); },
    onUpdate: (s) => { if (i === ativo) t = s.progress; },
  }));

  // a legenda de cada capítulo só vive na parte de baixo da tela: some antes de subir até o protagonista
  // (nas cenas com a foto aprovada, o focinho fica perto da metade da tela)
  caps.forEach((cap) => {
    const leg = cap.querySelector(':scope > .cap-legenda'); if (!leg) return;
    gsap.fromTo(leg, { opacity: 1 }, { opacity: 0, ease: 'none',
      scrollTrigger: { trigger: leg, start: 'bottom 80%', end: 'bottom 64%', scrub: true } });
  });

  // movimento com "peso": o protagonista persegue o alvo da rolagem com suavização (nada teleporta)
  const lerp = (a, b, k) => a + (b - a) * k;
  const pos = { x: null, y: 0, s: 1 }, bpos = { x: null, y: 0 };
  const setA = gsap.quickSetter(ator, 'css'), setB = gsap.quickSetter(borb, 'css');
  gsap.ticker.add((tempo) => {
    const r = ROTA[deitado ? 'deitado' : 'retrato'][ativo], k = Math.min(1, Math.max(0, t));
    const x = lerp(r[0][0], r[1][0], k) / 100 * W, y = lerp(r[0][1], r[1][1], k) / 100 * H, s = lerp(r[0][2], r[1][2], k);
    if (pos.x === null) { pos.x = x; pos.y = y; pos.s = s; }
    pos.x = lerp(pos.x, x, .12); pos.y = lerp(pos.y, y, .12); pos.s = lerp(pos.s, s, .12);
    const sz = tam * pos.s;
    setA({ x: pos.x - tam / 2, y: pos.y - tam / 2, scale: pos.s });

    // borboleta: voa à frente do focinho, pousa na prateleira (cap. 3) e no focinho (cap. 5)
    const bs = tam * .26; let bx, by, pousada = false;
    if (ativo === 2 && k > .5) { const p = POUSO[deitado ? 'deitado' : 'retrato']; bx = p[0] / 100 * W; by = p[1] / 100 * H; pousada = true; }
    else if (ativo === 4 && k > .45) { bx = pos.x + sz * .38; by = pos.y - sz * .02; pousada = true; }
    else { bx = pos.x + sz * .42 + Math.sin(tempo * 2.1) * sz * .08; by = pos.y - sz * .55 + Math.cos(tempo * 1.7) * sz * .07; }
    if (bpos.x === null) { bpos.x = bx; bpos.y = by; }
    bpos.x = lerp(bpos.x, bx, pousada ? .08 : .1); bpos.y = lerp(bpos.y, by, pousada ? .08 : .1);
    borb.classList.toggle('pousada', pousada);
    setB({ x: bpos.x - bs / 2, y: bpos.y - bs / 2 });
  });
})();
