// ─────────────────────────────────────────────────────────────────
//  PRODUCTOS DE NAVIDAD AL FINAL
//  Fuera de temporada, las fichas marcadas con  data-navidad  pasan al final
//  de su lista de productos. Se repite solo cada año:
//    · del 1 de noviembre al 6 de enero → en su sitio de siempre
//    · del 7 de enero al 31 de octubre → al final
//  Para marcar otro producto, añade  data-navidad  a su <div class="product-card ...">
// ─────────────────────────────────────────────────────────────────
(function () {
  var DESDE = { mes: 1, dia: 7 };     // 7 de enero: pasan al final
  var HASTA = { mes: 11, dia: 1 };    // 1 de noviembre: vuelven a su sitio
  var hoy = new Date(), m = hoy.getMonth() + 1, d = hoy.getDate();
  var n = m * 100 + d, desde = DESDE.mes * 100 + DESDE.dia, hasta = HASTA.mes * 100 + HASTA.dia;
  if (!(n >= desde && n < hasta)) return;
  function mover() {
    document.querySelectorAll('[data-navidad]').forEach(function (el) { if (el.parentNode) el.parentNode.appendChild(el); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mover); else mover();
})();
