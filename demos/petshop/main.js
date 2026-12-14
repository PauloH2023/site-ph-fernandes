// Leve: sem bibliotecas. Revelação ao rolar (momento 2) + contadores da faixa (momento 3).
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window);
  const revela = document.querySelectorAll('.revela');
  if (calmo) { revela.forEach((e) => e.classList.add('in')); return; }   // página estática e completa
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return;
    const irmaos = [...en.target.parentElement.children].filter((x) => x.classList.contains('revela'));
    en.target.style.transitionDelay = (Math.max(0, irmaos.indexOf(en.target)) % 4) * 0.06 + 's';
    en.target.classList.add('in'); io.unobserve(en.target);
  }), { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
  revela.forEach((e) => io.observe(e));

  // contadores: o número final já está no HTML (sem JS ele aparece certo); aqui só anima até ele
  const fmt = (n, milhar) => (milhar ? Math.round(n).toLocaleString('pt-BR') : String(Math.round(n)));
  const conta = new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target, alvo = +el.dataset.alvo, de = el.dataset.de ? +el.dataset.de : 0, milhar = 'milhar' in el.dataset;
    const t0 = performance.now(), dur = 1100;
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(de + (alvo - de) * e, milhar);
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo); conta.unobserve(el);
  }), { threshold: 0.6 });
  document.querySelectorAll('.conta').forEach((e) => conta.observe(e));
})();
