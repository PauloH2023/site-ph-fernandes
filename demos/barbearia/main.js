// DON CORTEZ — motor da cena (molde Pente Fino).
// 1) CONFIG única dos links de WhatsApp · 2) a luz da cena (arte final do salão, 26/12) guiada pela rolagem (GSAP + ScrollTrigger).
(() => {
  // ── 1. CONFIG: para virar o site de uma barbearia real, troque só este bloco ──
  const CONFIG = {
    whatsapp: '5584991291566',   // número da PH Fernandes (demo da vitrine); no cliente, o número dele
    abertura: 'Olá, PH! Vi a demonstração da Barbearia no seu site e quero um site assim.',
  };
  const linkWa = (rotulo) => 'https://wa.me/' + CONFIG.whatsapp + '?text=' +
    encodeURIComponent(CONFIG.abertura + ' (Toquei em: ' + rotulo + ')');
  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = linkWa(a.dataset.wa); });

  const palco = document.querySelector('.palco');

  // ── 2. a cena guiada pela rolagem ──
  // Degradação graciosa: movimento reduzido, economia de dados, rede 2G, pouca memória ou GSAP ausente → modo ESTÁTICO.
  const rede = navigator.connection || {};
  const fraco = matchMedia('(prefers-reduced-motion: reduce)').matches || rede.saveData === true ||
    /(^|-)2g$/.test(rede.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    !window.gsap || !window.ScrollTrigger;
  if (fraco) return;
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('anima');

  // a luz acende ao abrir (0 → nível do capítulo 1) e depois segue o capítulo ativo, sempre com suavização
  const caps = [...document.querySelectorAll('.cap')];
  const luz = { atual: 0, alvo: +caps[0].dataset.luz };
  caps.forEach((cap) => ScrollTrigger.create({
    trigger: cap, start: 'top 55%', end: 'bottom 55%',
    onToggle: (s) => { if (s.isActive) luz.alvo = +cap.dataset.luz; },
  }));
  // HERO EM PÉ: a cadeira nasce inteira ACIMA do texto do hero (nenhum texto sobre a cena). A posição da cadeira na
  // arte vem em data-cadeira-m (frações da foto em pé: x0 y0 x1 y1). Se a tela for baixa, a cena recua (escala a partir
  // do alto) até o pé da cadeira ficar 14px acima do selo; as bordas da foto recuada somem no escuro do salão.
  const fotoCena = palco.querySelector('.palco-fundo img'), heroTexto = caps[0].querySelector('.hero-texto');
  const selo = heroTexto.querySelector('.selo-google') || heroTexto;
  const navFim = () => document.querySelector('.topo').getBoundingClientRect().bottom;
  const medirCena = () => {
    palco.style.setProperty('--cena-s', '1'); palco.style.setProperty('--cena-y', '0px'); palco.classList.remove('cena-recuada');
    if (innerWidth >= innerHeight || !fotoCena.naturalWidth || !palco.dataset.cadeiraM) return;
    const [, y0, , y1] = palco.dataset.cadeiraM.split(' ').map(Number);
    const caixa = palco.getBoundingClientRect(), nw = fotoCena.naturalWidth, nh = fotoCena.naturalHeight;
    const s = Math.max(caixa.width / nw, caixa.height / nh);
    const oy = parseFloat(getComputedStyle(fotoCena).objectPosition.split(' ')[1]) / 100 || 0;
    const base = (caixa.height - nh * s) * oy;
    const topo = base + y0 * nh * s, pe = base + y1 * nh * s;                      // a cadeira, a partir do alto do palco
    const limite = selo.getBoundingClientRect().top - caixa.top - 14;                 // o pé fica 14px acima do selo
    const teto = navFim() - caixa.top + 4;                                            // e o encosto, abaixo do menu
    let k = Math.min(1, limite / pe), y = 0;
    if (k * topo < teto) { k = (limite - teto) / (pe - topo); y = teto - k * topo; }  // tela muito baixa: desce e encolhe
    k = Math.max(0.4, Math.min(1, k));
    palco.style.setProperty('--cena-s', k.toFixed(4)); palco.style.setProperty('--cena-y', y.toFixed(1) + 'px');
    palco.classList.toggle('cena-recuada', k < 0.995);
  };
  if (!fotoCena.complete) fotoCena.addEventListener('load', medirCena, { once: true });
  medirCena(); addEventListener('resize', medirCena);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medirCena);

  gsap.ticker.add(() => {
    luz.atual += (luz.alvo - luz.atual) * 0.06;
    palco.style.setProperty('--luz', luz.atual.toFixed(3));
  });
})();
