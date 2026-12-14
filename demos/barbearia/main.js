// Revelação na rolagem (IntersectionObserver). Sem bibliotecas: página leve para 4G.
(() => {
  const els = document.querySelectorAll('.revela');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((e) => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const irmaos = [...en.target.parentElement.children].filter((x) => x.classList.contains('revela'));
      en.target.style.transitionDelay = (Math.max(0, irmaos.indexOf(en.target)) % 4) * 0.07 + 's';
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
  els.forEach((e) => io.observe(e));
})();
