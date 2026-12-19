/* [19/12/2026] Preascolto: i 29 preset scelti da Urbano, registrati dall'app nota per nota, su una tastiera a 61 tasti (C1-C6).
   Ogni preset e' un file con 21 note (una ogni 3 tasti, da C1 a C6, in spazi di 4,1 s): i tasti in mezzo usano la nota vicina
   un semitono piu' su o piu' giu'. Il tasto FRASE suona una frase registrata dall'app con lo stesso preset. */
(function () {
  'use strict';
  var radice = document.getElementById('ascolta');
  if (!radice) return;

  var PRESET = [
    ['01 CLUB / STARTER', 'Urban Modulation Start', 0.6],
    ['02 BASS', 'Orange Style Blt', 0.3],
    ['02 BASS', 'Soft Londra', 0.3],
    ['03 SEQUENCE / ARP', 'War World', 0.4],
    ['04 PADS', 'Cosmic Intro Pad 21', 1.0],
    ['05 ORCHESTRA', 'Cello Noir Lament', 0.6],
    ['06 KEYS', 'Tonewheel Velvet Hour', 0.3],
    ['07 LEAD', 'Hyperion Glide Arc', 0.3],
    ['08 SYNTH / POLY', 'Urban Big Poly', 0.5],
    ['09 PLUCK', 'Bongo Wood Signal', 0.5],
    ['11 PERC ARP / GLITCH', 'Bongo Talk Arp', 0.5],
    ['12 GUITARS', 'Amber Melodic Techno', 0.5],
    ['13 BELLS & MALLETS', 'Crystal Kalimba Stars', 0.8],
    ['14 BOWED STRINGS', 'Concerto Violin Jasmine', 0.6],
    ['15 ORGANS', 'Hollow Pulse Organ', 0.25],
    ['16 VOICES & CHOIRS', 'Choir Opal Aura', 0.9],
    ['17 WORLD / ETHNIC', 'Harp Qanun Steps', 0.8],
    ['18 ORGANIC PERC', 'Vibes Rumba Smoke', 0.8],
    ['19 HITS & STABS', 'Arp Pluck Sax Cascade', 0.4],
    ['20 DISTORTED', 'Phasewarp Talking Loop', 0.4],
    ['21 ELECTRO CHAOS', 'Vocoder Talking Choir', 0.6],
    ['22 RETRO / VINTAGE', 'Model Lead Sunset', 0.3],
    ['23 STRING MACHINES', 'Viola Pizz Wanderer', 0.6],
    ['24 SYNTH LONG', 'Supersaw Long Wanderer', 0.9],
    ['25 TEXTURES', 'Phasewarp Whisper Grains', 1.0],
    ['26 SOUNDSCAPES', 'Ebony Clarinet Mirage', 1.0],
    ['27 NOISE TEXTURES', 'Wind Voices Drift', 1.0],
    ['28 RISERS / TRANSITIONS', 'Brass Swell Horizon', 1.0],
    ['29 TAPE & OPTICAL', 'Hyperion Tape Lead', 0.4]
  ];
  var PRIMA = 36, ULTIMA = 96, PASSO = 3, SPAZIO = 4.1, NOMI = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var NERI = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };

  var tastiera = document.getElementById('tastiera');
  var letto = document.getElementById('letto');
  var cursore = document.getElementById('cursoreTastiera');
  var dBanco = document.getElementById('dispBanco'), dNome = document.getElementById('dispNome'), dStato = document.getElementById('dispStato');
  var btnFrase = document.getElementById('btnFrase'), btnPrec = document.getElementById('presetPrec'), btnSucc = document.getElementById('presetSucc');
  var griglia = document.getElementById('presetGriglia');

  var ctx = null, uscita = null, attuale = 4, buffer = {}, inizi = {}, caricando = {}, voci = [], frase = null, fraseBuf = {}, ottava = 0;
  var tasti = {};

  /* ---------- la tastiera: 36 tasti bianchi, 25 neri ---------- */
  var bianchi = [];
  for (var n = PRIMA; n <= ULTIMA; n++) if (!NERI[n % 12]) bianchi.push(n);
  var lb = 100 / bianchi.length;
  bianchi.forEach(function (n, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tasto bianco'; b.style.left = (i * lb) + '%'; b.style.width = lb + '%';
    b.dataset.nota = n; b.setAttribute('aria-label', NOMI[n % 12] + (Math.floor(n / 12) - 2));
    if (n % 12 === 0) { var s = document.createElement('span'); s.textContent = 'C' + (Math.floor(n / 12) - 2); b.appendChild(s); }
    tastiera.appendChild(b); tasti[n] = b;
  });
  for (n = PRIMA; n <= ULTIMA; n++) {
    if (!NERI[n % 12]) continue;
    var sx = bianchi.indexOf(n - 1);
    var sp = { 1: -0.12, 3: 0.12, 6: -0.14, 8: 0, 10: 0.14 }[n % 12];   // i neri un po' spostati, come su una tastiera vera
    var b2 = document.createElement('button');
    b2.type = 'button'; b2.className = 'tasto nero';
    b2.style.left = ((sx + 1) * lb - lb * 0.31 + sp * lb * 0.5) + '%'; b2.style.width = (lb * 0.62) + '%';
    b2.dataset.nota = n; b2.setAttribute('aria-label', NOMI[n % 12] + (Math.floor(n / 12) - 2));
    tastiera.appendChild(b2); tasti[n] = b2;
  }

  /* ---------- audio ---------- */
  function contesto() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { dStato.textContent = 'Il browser non suona audio'; return null; }
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // iPhone: suona anche col tasto silenzioso
      ctx = new AC({ latencyHint: 'interactive' });
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -4; comp.knee.value = 4; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.15;
      uscita = ctx.createGain(); uscita.gain.value = 0.85;
      uscita.connect(comp); comp.connect(ctx.destination);
    }
    return ctx;
  }
  var avviato = false;   // il suono si scarica solo quando la sezione si avvicina (o al primo tocco)
  function sveglia() { if (!avviato) { avviato = true; } var c = contesto(); if (c && c.state !== 'running') c.resume(); }
  function scarica(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (ab) { return new Promise(function (ok, ko) { contesto().decodeAudioData(ab, ok, ko); }); });
  }
  function nn(i) { return (i < 10 ? '0' : '') + i; }
  function carica(i) {
    if (buffer[i]) return Promise.resolve(buffer[i]);
    if (caricando[i]) return caricando[i];
    caricando[i] = scarica('audio/preascolto/p' + nn(i + 1) + '.mp3').then(function (buf) {
      // dove parte davvero ogni nota nel suo spazio (il formato MP3 aggiunge qualche millisecondo all'inizio)
      var sr = buf.sampleRate, a = buf.getChannelData(0), b = buf.numberOfChannels > 1 ? buf.getChannelData(1) : a, st = [];
      for (var k = 0; k < 21; k++) {
        var s0 = Math.floor(k * SPAZIO * sr), s1 = Math.min(a.length, s0 + Math.floor(0.4 * sr)), on = s0 + Math.floor(0.1 * sr);
        for (var j = s0; j < s1; j++) { if (Math.abs(a[j]) > 0.0006 || Math.abs(b[j]) > 0.0006) { on = j; break; } }
        st.push(Math.max(s0, on - Math.floor(0.002 * sr)) / sr);
      }
      buffer[i] = buf; inizi[i] = st; return buf;
    });
    caricando[i].catch(function () { delete caricando[i]; });
    return caricando[i];
  }
  function suona(nota) {
    var c = contesto(); if (!c || !buffer[attuale]) return null;
    nota = Math.max(PRIMA, Math.min(ULTIMA, nota));
    var k = Math.round((nota - PRIMA) / PASSO), base = PRIMA + k * PASSO;
    var src = c.createBufferSource(); src.buffer = buffer[attuale];
    src.playbackRate.value = Math.pow(2, (nota - base) / 12);
    var g = c.createGain(), t = c.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.004);
    src.connect(g); g.connect(uscita);
    var off = inizi[attuale][k], fine = (k + 1) * SPAZIO - off - 0.02;
    src.start(t, off, fine);
    var v = { nota: nota, src: src, g: g, rel: PRESET[attuale][2] };
    src.onended = function () { var p = voci.indexOf(v); if (p >= 0) voci.splice(p, 1); };
    voci.push(v);
    if (voci.length > 16) ferma(voci[0], 0.05);
    return v;
  }
  function ferma(v, rel) {
    if (!v || !ctx) return;
    var t = ctx.currentTime, r = rel != null ? rel : v.rel;
    try { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.setTargetAtTime(0, t, r / 4); v.src.stop(t + r + 0.1); } catch (e) {}
    var p = voci.indexOf(v); if (p >= 0) voci.splice(p, 1);
  }
  function fermaTutto() { voci.slice().forEach(function (v) { ferma(v, 0.08); }); Object.keys(tasti).forEach(function (n) { tasti[n].classList.remove('giu'); }); }

  /* ---------- preset ---------- */
  function mostra(i) {
    attuale = i;
    dBanco.textContent = PRESET[i][0]; dNome.textContent = PRESET[i][1];
    Array.prototype.forEach.call(griglia.querySelectorAll('button'), function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); b.classList.toggle('attivo', j === i); });
    fermaFrase(); fermaTutto();
    if (!avviato) { dStato.textContent = 'Suona la tastiera'; return; }
    if (buffer[i]) { dStato.textContent = 'Suona la tastiera'; return; }
    dStato.textContent = 'Carico il suono...'; radice.classList.add('carica');
    carica(i).then(function () { if (attuale === i) { dStato.textContent = 'Suona la tastiera'; radice.classList.remove('carica'); } })
      .catch(function () { if (attuale === i) { dStato.textContent = 'Il suono non si carica: riprova'; radice.classList.remove('carica'); } });
  }
  PRESET.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<small></small><b></b>'; b.firstChild.textContent = p[0]; b.lastChild.textContent = p[1];
    b.addEventListener('click', function () { sveglia(); mostra(i); });
    griglia.appendChild(b);
  });
  btnPrec.addEventListener('click', function () { sveglia(); mostra((attuale + PRESET.length - 1) % PRESET.length); });
  btnSucc.addEventListener('click', function () { sveglia(); mostra((attuale + 1) % PRESET.length); });

  /* ---------- frase ---------- */
  function fermaFrase() {
    if (frase) { try { frase.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); frase.src.stop(ctx.currentTime + 0.3); } catch (e) {} frase = null; }
    btnFrase.classList.remove('suona'); btnFrase.querySelector('span').textContent = '\u25B6'; btnFrase.setAttribute('aria-label', 'Ascolta una frase suonata con questo preset');
  }
  btnFrase.addEventListener('click', function () {
    sveglia();
    if (frase) { fermaFrase(); return; }
    var i = attuale; btnFrase.classList.add('suona'); btnFrase.querySelector('span').textContent = '\u25A0'; btnFrase.setAttribute('aria-label', 'Ferma la frase');
    var p = fraseBuf[i] ? Promise.resolve(fraseBuf[i]) : scarica('audio/preascolto/f' + nn(i + 1) + '.mp3').then(function (b) { fraseBuf[i] = b; return b; });
    p.then(function (buf) {
      if (attuale !== i || !btnFrase.classList.contains('suona')) return;
      var src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.connect(g); g.connect(uscita); src.start();
      frase = { src: src, g: g }; src.onended = function () { if (frase && frase.src === src) fermaFrase(); };
    }).catch(function () { fermaFrase(); dStato.textContent = 'La frase non si carica: riprova'; });
  });

  /* ---------- mouse, dita, penna: si suona anche trascinando ---------- */
  var dita = {};   // pointerId -> { nota, voce }
  function notaSotto(x, y) {
    var el = document.elementFromPoint(x, y);
    while (el && el !== tastiera && !(el.dataset && el.dataset.nota)) el = el.parentNode;
    return el && el.dataset && el.dataset.nota ? +el.dataset.nota : null;
  }
  function premi(id, nota) {
    var d = dita[id]; if (d && d.nota === nota) return;
    if (d) { ferma(d.voce); if (tasti[d.nota] && !altroTiene(id, d.nota)) tasti[d.nota].classList.remove('giu'); }
    if (nota == null) { delete dita[id]; return; }
    dita[id] = { nota: nota, voce: suona(nota) }; tasti[nota].classList.add('giu');
  }
  function altroTiene(id, nota) { for (var k in dita) if (k != id && dita[k].nota === nota) return true; for (var t in tasto) if (tasto[t] === nota) return true; return false; }
  function lascia(id) { var d = dita[id]; if (!d) return; ferma(d.voce); delete dita[id]; if (tasti[d.nota] && !altroTiene(id, d.nota)) tasti[d.nota].classList.remove('giu'); }
  tastiera.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button > 0) return;
    if (!avviato || (!buffer[attuale] && !caricando[attuale])) { sveglia(); mostra(attuale); }
    sveglia(); attiva = true;
    var nota = notaSotto(e.clientX, e.clientY); if (nota == null) return;
    e.preventDefault();
    try { tastiera.setPointerCapture(e.pointerId); } catch (er) {}
    premi(e.pointerId, nota);
  });
  tastiera.addEventListener('pointermove', function (e) { if (!dita[e.pointerId]) return; var nota = notaSotto(e.clientX, e.clientY); if (nota != null) premi(e.pointerId, nota); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { tastiera.addEventListener(t, function (e) { lascia(e.pointerId); }); });
  tastiera.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  // tastiera del computer o Invio/Spazio sul tasto scelto con Tab
  tastiera.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.nota && !e.repeat) { e.preventDefault(); sveglia(); premi('k' + e.target.dataset.nota, +e.target.dataset.nota); } });
  tastiera.addEventListener('keyup', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.nota) lascia('k' + e.target.dataset.nota); });

  /* ---------- tastiera del computer: A W S E D F T G Y H U J K O L P ; (Z e X cambiano ottava) ---------- */
  var MAPPA = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16, 'ò': 16 };
  var tasto = {}, attiva = false;
  radice.addEventListener('pointerdown', function () { attiva = true; });
  document.addEventListener('pointerdown', function (e) { if (!radice.contains(e.target)) attiva = false; });
  window.addEventListener('keydown', function (e) {
    if (!attiva || e.metaKey || e.ctrlKey || e.altKey) return;
    var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    var k = (e.key || '').toLowerCase();
    if (k === 'z' || k === 'x') { ottava = Math.max(-2, Math.min(2, ottava + (k === 'z' ? -1 : 1))); dStato.textContent = 'Ottava ' + (ottava > 0 ? '+' : '') + ottava; e.preventDefault(); return; }
    if (!(k in MAPPA) || e.repeat) return;
    e.preventDefault(); sveglia();
    var nota = 60 + ottava * 12 + MAPPA[k]; if (nota < PRIMA || nota > ULTIMA) return;
    tasto[k] = nota; premi('t' + k, nota);
  });
  window.addEventListener('keyup', function (e) { var k = (e.key || '').toLowerCase(); if (k in tasto) { delete tasto[k]; lascia('t' + k); } });
  window.addEventListener('blur', function () { tasto = {}; Object.keys(dita).forEach(lascia); });

  /* ---------- cursore: sposta la tastiera quando non entra tutta (telefono) ---------- */
  function aggiornaCursore() {
    var troppo = letto.scrollWidth - letto.clientWidth > 4;
    cursore.hidden = !troppo; radice.classList.toggle('scorre', troppo);
    if (troppo) cursore.value = Math.round(100 * letto.scrollLeft / (letto.scrollWidth - letto.clientWidth));
  }
  cursore.addEventListener('input', function () { letto.scrollLeft = (letto.scrollWidth - letto.clientWidth) * cursore.value / 100; });
  letto.addEventListener('scroll', function () { if (document.activeElement !== cursore) cursore.value = Math.round(100 * letto.scrollLeft / Math.max(1, letto.scrollWidth - letto.clientWidth)); }, { passive: true });
  window.addEventListener('resize', aggiornaCursore);
  function centra() { var c4 = tasti[60]; if (c4 && letto.scrollWidth > letto.clientWidth) letto.scrollLeft = c4.offsetLeft - letto.clientWidth * 0.25; aggiornaCursore(); }

  /* ---------- avvio: il suono si scarica quando la sezione si avvicina ---------- */
  mostra(attuale); centra();
  function avvia() { if (avviato && buffer[attuale]) return; avviato = true; contesto(); mostra(attuale); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (v) { if (v.some(function (x) { return x.isIntersecting; })) { avvia(); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(radice);
  } else avvia();
})();
