/* Teclado (acessibilidade) — sem mudar layout, cor ou design.
 * O motor (GSAP autoAlpha) põe visibility:hidden nos blocos que ainda não entraram na rolagem;
 * elemento escondido não recebe foco, então o Tab pulava os botões da LYRA ONE, do Nexus e do rodapé.
 * Aqui: se o próximo elemento (na ordem da página = ordem visual) está escondido, a página rola até o
 * ponto da cena em que ele aparece e só então recebe o foco (com o contorno dourado de sempre).
 * Com movimento reduzido ou sem o motor, nada está escondido e o Tab segue o padrão do navegador. */
(function () {
  'use strict';
  var SEL = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

  function existe(el) { return el.getClientRects().length > 0 || el.closest('.stage'); }
  function escondido(el) {
    if (getComputedStyle(el).visibility === 'hidden') return true;
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) if (parseFloat(getComputedStyle(n).opacity) < 0.05) return true;
    return false;
  }
  function exibido(el) {   // display:none (ex.: menu no celular) fica fora, como no padrão do navegador
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) if (getComputedStyle(n).display === 'none') return false;
    return true;
  }
  // ponto (0..1) da cena em que o elemento está na tela
  function pontoNaCena(el) {
    var beat = el.closest('[data-in],[data-out]'), fade = el.closest('[data-fade]');
    if (fade) { var f = fade.dataset.fade.split(',').map(parseFloat); return Math.min(f[1] + 0.03, 0.99); }
    if (beat) {
      var i = parseFloat(beat.dataset.in || '0'), o = parseFloat(beat.dataset.out || '1');
      return Math.min(i + 0.12, (i + o) / 2);
    }
    return 0.5;
  }
  function rolarAte(el) {
    var sec = el.closest('[data-scene]'), st = sec && sec._st;
    var y;
    if (st) y = st.start + pontoNaCena(el) * (st.end - st.start);
    else y = el.getBoundingClientRect().top + scrollY - innerHeight / 2;
    scrollTo(0, Math.max(0, Math.round(y)));
  }
  function focarQuandoVisivel(el, t0) {
    if (!escondido(el)) { el.focus({ preventScroll: true }); if (document.activeElement === el) return; }
    if (performance.now() - t0 > 1800) { el.focus(); return; }
    requestAnimationFrame(function () { focarQuandoVisivel(el, t0); });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.documentElement.classList.contains('static')) return;
    var lista = Array.prototype.filter.call(document.querySelectorAll(SEL), function (el) { return exibido(el) && existe(el); });
    var i = lista.indexOf(document.activeElement);
    var alvo = lista[e.shiftKey ? (i < 0 ? lista.length - 1 : i - 1) : i + 1];
    if (!alvo || !escondido(alvo)) return;           // visível: o navegador cuida, igual a sempre
    e.preventDefault();
    rolarAte(alvo);
    focarQuandoVisivel(alvo, performance.now());
  }, true);
})();
