// DON CORTEZ — motor da cena (molde Pente Fino).
// 1) CONFIG única dos links de WhatsApp · 2) interação-assinatura: o serviço acende a sua ferramenta (toque ou rolagem)
// 3) a luz e o palco guiados pela rolagem (GSAP + ScrollTrigger).
(() => {
  // ── 1. CONFIG: para virar o site de uma barbearia real, troque só este bloco ──
  const CONFIG = {
    whatsapp: '5584991291566',   // número da PH Fernandes (demo da vitrine); no cliente, o número dele
    abertura: 'Olá, PH! Vi a demonstração da Barbearia no seu site e quero um site assim.',
  };
  const linkWa = (rotulo) => 'https://wa.me/' + CONFIG.whatsapp + '?text=' +
    encodeURIComponent(CONFIG.abertura + ' (Toquei em: ' + rotulo + ')');
  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = linkWa(a.dataset.wa); });

  // ── 2. o serviço acende a sua ferramenta ──
  const palco = document.querySelector('.palco');
  const ferrs = [...palco.querySelectorAll('.ferr')];
  const servicos = [...document.querySelectorAll('.servico')];
  const acender = (li) => {
    const nomes = li ? li.dataset.ferr.split(' ') : [];
    ferrs.forEach((f) => f.classList.toggle('on', nomes.includes(f.dataset.ferr)));
    servicos.forEach((s) => s.classList.toggle('on', s === li));
  };
  servicos.forEach((li) => {
    li.tabIndex = 0;
    li.addEventListener('click', (e) => { if (!e.target.closest('a')) acender(li); });
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); acender(li); } });
  });

  // ── 3. a cena guiada pela rolagem ──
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
  // a bancada: o serviço que passa pelo meio da tela acende a sua ferramenta
  servicos.forEach((li) => ScrollTrigger.create({
    trigger: li, start: 'top 70%', end: 'bottom 40%',
    onToggle: (s) => { if (s.isActive) acender(li); else if (li.classList.contains('on') && !servicos.some((x) => x !== li && x.classList.contains('on'))) acender(null); },
  }));
  // profundidade: o nome vazado anda mais devagar que a cadeira (parallax curto, só transform)
  gsap.to(palco.querySelector('.letreiro'), { yPercent: -8, ease: 'none',
    scrollTrigger: { trigger: '.historia', start: 'top top', end: 'bottom bottom', scrub: true } });

  gsap.ticker.add(() => {
    luz.atual += (luz.alvo - luz.atual) * 0.06;
    palco.style.setProperty('--luz', luz.atual.toFixed(3));
  });
})();
