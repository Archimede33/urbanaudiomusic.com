/* Urban Audio Music - la lingua del sito.
   La pagina di partenza e' in inglese; chi ha il browser in italiano va da solo alla pagina italiana, e i tasti EN | IT in alto
   cambiano lingua quando vuole. La scelta resta solo nel suo browser. */
(function () {
  'use strict';
  var CHIAVE = 'lingua', doc = document.documentElement, qui = doc.lang === 'it' ? 'it' : 'en', scelta = null;
  try { scelta = window.localStorage.getItem(CHIAVE); } catch (e) {}
  var browser = String((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
  if (qui === 'en' && (scelta === 'it' || (scelta !== 'en' && browser.indexOf('it') === 0))) {
    var altra = document.querySelector('link[hreflang="it"][data-qui]');
    if (altra) { window.location.replace(altra.getAttribute('data-qui') + window.location.search + window.location.hash); return; }
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[data-lingua]') : null; if (!a) return;
    try { window.localStorage.setItem(CHIAVE, a.getAttribute('data-lingua')); } catch (er) {}
  });
})();
