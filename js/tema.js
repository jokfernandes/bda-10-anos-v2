/* Aplica o tema antes de pintar a página, para não piscar. O escuro é o padrão: é a cor das artes oficiais. */
(function () {
  var t = null;
  try { t = localStorage.getItem('bda10:tema'); } catch (e) {}
  if (t === 'light') document.documentElement.dataset.theme = 'light';
})();
