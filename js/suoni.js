/* Urban Audio Music - [27/12/2026] i suoni da toccare (sezione "189 strumenti").
   Ogni pad scarica il suo suono solo quando lo tocchi, e poi lo tiene pronto. Un altro tocco lo ferma; toccandone un altro si passa a quello.
   I suoni sono registrati dall'app (audio/suoni), le onde disegnate sui pad sono le loro. Niente parte da solo. */
(function () {
  'use strict';
  var pad = Array.prototype.slice.call(document.querySelectorAll('.pad-suono'));
  if (!pad.length) return;
  var BASE = document.documentElement.getAttribute('data-base') || '', VERSIONE = 1;
  var ctx = null, uscita = null, pronti = {}, acceso = null, voce = null, giro = 0;

  function contesto() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // iPhone: suona anche col tasto silenzioso
    ctx = new AC({ latencyHint: 'interactive' });
    uscita = ctx.createGain(); uscita.gain.value = 0.9; uscita.connect(ctx.destination);
    return ctx;
  }
  function spegni(b) { b.classList.remove('suona', 'carica'); b.setAttribute('aria-pressed', 'false'); }
  function ferma() {
    giro++;
    if (voce) {
      var v = voce, t = ctx.currentTime; voce = null; v.s.onended = null;
      try { v.g.gain.setValueAtTime(1, t); v.g.gain.linearRampToValueAtTime(0, t + 0.08); v.s.stop(t + 0.1); } catch (e) {}   // si spegne in 80 millesimi, senza tic
    }
    if (acceso) { spegni(acceso); acceso = null; }
  }
  function prendi(f) {
    if (pronti[f]) return Promise.resolve(pronti[f]);
    return fetch(BASE + 'audio/suoni/' + f + '.mp3?v=' + VERSIONE)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (ab) { return new Promise(function (ok, ko) { ctx.decodeAudioData(ab, ok, ko); }); })
      .then(function (buf) { pronti[f] = buf; return buf; });
  }
  function tocca(b) {
    var era = acceso === b;
    ferma();
    if (era) return;
    var c = contesto(); if (!c) return;
    if (c.state !== 'running') c.resume();
    try { document.dispatchEvent(new Event('suona-pad')); } catch (e) {}   // la frase della tastiera si ferma
    var mio = giro, f = b.getAttribute('data-f');
    acceso = b; b.setAttribute('aria-pressed', 'true'); if (!pronti[f]) b.classList.add('carica');
    prendi(f).then(function (buf) {
      if (mio !== giro) return;   // intanto ne hai toccato un altro
      var s = c.createBufferSource(), g = c.createGain();
      s.buffer = buf; s.connect(g); g.connect(uscita);
      s.onended = function () { if (mio === giro) { voce = null; spegni(b); acceso = null; giro++; } };
      b.classList.remove('carica'); b.style.setProperty('--d', buf.duration.toFixed(2) + 's'); b.classList.add('suona');
      s.start(); voce = { s: s, g: g };
    }).catch(function () { if (mio === giro) ferma(); });
  }
  pad.forEach(function (b) { b.addEventListener('click', function () { tocca(b); }); });
  document.addEventListener('suona-tastiera', ferma);   // suoni la tastiera d'ascolto: il pad si ferma
  document.addEventListener('visibilitychange', function () { if (document.hidden) ferma(); });
})();
