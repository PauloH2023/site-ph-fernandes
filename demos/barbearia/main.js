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
  if (fraco) { document.documentElement.classList.remove('anima'); if (window.medirCena) window.medirCena(); return; }   // modo parado
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('anima');

  // a luz acende ao abrir (0 → nível do capítulo 1) e depois segue o capítulo ativo, sempre com suavização
  const caps = [...document.querySelectorAll('.cap')];
  const luz = { atual: 0, alvo: +caps[0].dataset.luz };
  caps.forEach((cap) => ScrollTrigger.create({
    trigger: cap, start: 'top 55%', end: 'bottom 55%',
    onToggle: (s) => { if (s.isActive) luz.alvo = +cap.dataset.luz; },
  }));
  // a luz de cada capítulo (a 1ª vez ela acende pelo CSS, assim que a foto chega — ver o script do hero): começa no
  // nível do capítulo 1 (sem voltar a escurecer) e segue o capítulo ativo, contada pelo TEMPO (não por quadro)
  luz.atual = luz.alvo;
  gsap.ticker.add((tempo, dt) => {
    if (!palco.classList.contains('acesa')) return;
    if (Math.abs(luz.alvo - luz.atual) < 0.002) return;                          // parada: não reescreve estilo à toa
    luz.atual += (luz.alvo - luz.atual) * (1 - Math.exp(-dt / 300));
    palco.style.setProperty('--luz', luz.atual.toFixed(3));
  });
})();
