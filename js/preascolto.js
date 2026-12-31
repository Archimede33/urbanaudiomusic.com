/* [19/12/2026] Preascolto: i preset scelti da Urbano (29 il 19/12, 28 dal 21/12, 29 dal 22/12 con il pianoforte), registrati dall'app nota per nota, su una tastiera a 61 tasti (C1-C6).
   Seconda versione (sera, dopo l'ascolto di Urbano: "sembra un mandolino"): ogni nota e' registrata intera dal motore vero,
   4 s tenuta (il pianoforte 8 le basse e 6 le medie) e poi la sua coda vera (rilascio ed effetti del preset), fino al silenzio.
   Ogni preset e' un file con 21 note (una ogni 3 tasti, da C1 a C6): i tasti in mezzo usano la nota vicina un semitono piu' su
   o piu' giu'. Dove inizia, dove si rilascia e dove finisce ogni nota lo dice audio/preascolto/indice.json.
   Quando lasci il tasto si passa alla coda vera registrata dall'app, allo stesso volume a cui era arrivata la nota.
   Un tocco breve lascia arrivare la nota al suo volume pieno, poi parte la coda (cosi' anche un clic fa sentire il suono vero).
   Il tasto FRASE suona una frase registrata dall'app con lo stesso preset. */
(function () {
  'use strict';
  var radice = document.getElementById('ascolta');
  if (!radice) return;
  // [22DIC2026] due lingue: i testi seguono la lingua della pagina, e i suoni stanno in una cartella sola (la pagina italiana e' in /it/)
  var EN = document.documentElement.lang === 'en', BASE = document.documentElement.getAttribute('data-base') || '';
  var T = EN ? { suona: 'Play the keyboard', carico: 'Loading the sound...', errore: 'The sound did not load: try again', niente: 'This browser cannot play audio',
                 frase: 'Listen to a phrase played with this preset', scrittaFrase: 'PHRASE', scrittaIntro: 'INTRO', intro: 'Listen to the Intro', introPronto: 'Press a key: the Intro starts', introSuona: 'Then press > and play', ferma: 'Stop the phrase', erroreFrase: 'The phrase did not load: try again', ottava: 'Octave ' }
             : { suona: 'Suona la tastiera', carico: 'Carico il suono...', errore: 'Il suono non si carica: riprova', niente: 'Il browser non suona audio',
                 frase: 'Ascolta una frase suonata con questo preset', scrittaFrase: 'FRASE', scrittaIntro: 'INTRO', intro: 'Ascolta l\'Intro', introPronto: 'Premi un tasto: parte l\'Intro', introSuona: 'Poi premi > e suoni tu', ferma: 'Ferma la frase', erroreFrase: 'La frase non si carica: riprova', ottava: 'Ottava ' };

  // [banco, nome, rilascio dell'app in secondi (il piu' lungo tra INST 1 e INST 2, dal file del preset)]
  // [20DIC2026] si parte sempre dal primo della lista: Urban Modulation Start
  // [31DIC2026] Urbano: "Cosmic pad e' troppo sentito, voglio sostituirlo con questa cosa che e' molto piu' originale"
  // [20DIC2026 sera] quarto numero = RILASCIO CONTINUO (in secondi): misurato contro l'app vera (fixed58) su tutte le 21 note,
  // e' meglio del lettore di prima in 19 preset su 29; negli altri 10 resta il lettore di prima. (Dal 21/12: 18 su 28, senza Soft Londra.)
  // [21DIC2026] NUOVO ORDINE: i primi 7 scelti da Urbano (Urban Modulation Start, Cosmic Intro Pad 21, Orange Style Blt, Cello Noir Lament,
  // Urban Big Poly, Amber Melodic Techno, Concerto Violin Jasmine); poi si alternano un suono cristallino/definito e uno pieno/caldo
  // (attacco e armonici misurati sulle registrazioni). Tolto Soft Londra: resta un solo basso. I file pNN/fNN e indice.json seguono questo ordine.
  // [22DIC2026] il PIANOFORTE (Ionian Grand KY) e' il secondo: Urbano, "dobbiamo inserirlo per forza anche sul sito". Quinto numero = numero del file (pNN, fNN, indice.json):
  // cosi' per cambiare l'ordine basta spostare la riga, senza rinominare i file. Il quarto numero (rilascio continuo) e' 0 dove non si usa; per il pianoforte 0,6 s, misurato contro l'app su 63 tocchi.
  var PRESET = [
    ['01 CLUB / STARTER', 'Intro Urban Audio Music', 0, 0, 0],   // [27DIC2026] l'Intro: musica di Urbano, voce di Sissy Belou. Un file solo (intro.mp3), lo fanno partire tutti i tasti e il tasto INTRO. 0 = niente note
    ['01 CLUB / STARTER', 'Urban Modulation Start', 2.12, 2.12, 1],
    ['06 KEYS', 'Ionian Grand', 0.6, 0.6, 29],
    ['16 VOICES & CHOIRS', 'Experimental', 0, 0, 30, 1],   // [31DIC2026] al posto di Cosmic Intro Pad 21. La voce di Sissy Belou: una frase di 12,8 secondi in un file solo (f30.mp3). Il sesto numero dice che e' una frase: un tocco e va fino in fondo, e ogni tasto la porta piu' su o piu' giu', come fa l'app
    ['02 BASS', 'Orange Style Blt', 2.283, 2.283, 3],
    ['05 ORCHESTRA', 'Cello Noir Lament', 0.9, 0.9, 4],
    ['08 SYNTH / POLY', 'Urban Big Poly', 0.021, 0, 5],
    ['12 GUITARS', 'Amber Melodic Techno', 2, 2, 6],
    ['14 BOWED STRINGS', 'Concerto Violin Jasmine', 2.2, 2.2, 7],
    ['13 BELLS & MALLETS', 'Crystal Kalimba Stars', 0.4, 0.85, 8],
    ['28 RISERS / TRANSITIONS', 'Brass Swell Horizon', 0.26, 0, 9],
    ['03 SEQUENCE / ARP', 'War World', 4, 4, 10],
    ['16 VOICES & CHOIRS', 'Choir Opal Aura', 1.4, 1.4, 11],
    ['17 WORLD / ETHNIC', 'Harp Qanun Steps', 0.32, 0.6, 12],
    ['29 TAPE & OPTICAL', 'Hyperion Tape Lead', 0.7, 0.7, 13],
    ['25 TEXTURES', 'Phasewarp Whisper Grains', 0.45, 0.45, 14],
    ['26 SOUNDSCAPES', 'Ebony Clarinet Mirage', 0.6, 0.6, 15],
    ['09 PLUCK', 'Bongo Wood Signal', 0.52, 0.52, 16],
    ['24 SYNTH LONG', 'Supersaw Long Wanderer', 0.6, 0, 17],
    ['18 ORGANIC PERC', 'Vibes Rumba Smoke', 0.6, 0.6, 18],
    ['15 ORGANS', 'Hollow Pulse Organ', 0.2, 0, 19],
    ['22 RETRO / VINTAGE', 'Model Lead Sunset', 0.5, 0.5, 20],
    ['21 ELECTRO CHAOS', 'Vocoder Talking Choir', 1.4, 1.4, 21],
    ['23 STRING MACHINES', 'Viola Pizz Wanderer', 1.12, 1.12, 22],
    ['06 KEYS', 'Tonewheel Velvet Hour', 0.26, 0.26, 23],
    ['11 PERC ARP / GLITCH', 'Bongo Talk Arp', 0.3, 0.3, 24],
    ['07 LEAD', 'Hyperion Glide Arc', 0.45, 0, 25],
    ['20 DISTORTED', 'Phasewarp Talking Loop', 0.22, 0, 26],
    ['19 HITS & STABS', 'Arp Pluck Sax Cascade', 0.5, 0, 27],
    ['27 NOISE TEXTURES', 'Wind Voices Drift', 1.6, 0, 28]
  ];
  var VERSIONE = 10;   // [31DIC2026: Experimental al posto di Cosmic Intro Pad 21] [26DIC2026: rifatti 11 preset, con gli effetti di oggi: 4, 6, 7, 8, 11, 12, 17, 22, 23, 25, 27] [22DIC2026: il pianoforte] cambia quando cambiano i file del suono (cosi' il browser non tiene quelli vecchi)  [20DIC2026: 5 preset ricostruiti; Cosmic C5 senza il secondo colpo; 18:30 Cosmic con la zona C6 (fixed58)]  [21DIC2026: nuovo ordine, 28 preset: i numeri dei file sono cambiati]
  var PRIMA = 36, ULTIMA = 96, PASSO = 3, NOMI = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var NERI = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };
  var MAX_VOCI = 24, PRESET_IN_MEMORIA = 2, FRASI_IN_MEMORIA = 3;

  var tastiera = document.getElementById('tastiera');
  var letto = document.getElementById('letto');
  var cursore = document.getElementById('cursoreTastiera');
  var dBanco = document.getElementById('dispBanco'), dNome = document.getElementById('dispNome'), dStato = document.getElementById('dispStato');
  var btnFrase = document.getElementById('btnFrase'), btnPrec = document.getElementById('presetPrec'), btnSucc = document.getElementById('presetSucc');
  var griglia = document.getElementById('presetGriglia');

  var ctx = null, uscita = null, attuale = 0, dati = {}, ordine = [], caricando = {}, voci = [], frase = null, fraseBuf = {}, fraseOrdine = [], ottava = 0;
  var indice = null, tasti = {};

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
      if (!AC) { dStato.textContent = T.niente; return null; }
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // iPhone: suona anche col tasto silenzioso
      ctx = new AC({ latencyHint: 'interactive' });
      var comp = ctx.createDynamicsCompressor();   // solo una protezione per gli accordi forti: sotto -4 dB non tocca niente
      comp.threshold.value = -4; comp.knee.value = 4; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.15;
      uscita = ctx.createGain(); uscita.gain.value = 0.85;
      uscita.connect(comp); comp.connect(ctx.destination);
    }
    return ctx;
  }
  var avviato = false;   // il suono si scarica solo quando la sezione si avvicina (o al primo tocco)
  function sveglia() { if (!avviato) { avviato = true; } var c = contesto(); if (c && c.state !== 'running') c.resume(); try { document.dispatchEvent(new Event('suona-tastiera')); } catch (e) {} }   // [27DIC2026] i suoni da toccare (suoni.js) si fermano quando suoni la tastiera
  document.addEventListener('suona-pad', function () { fermaFrase(); });   // e la frase si ferma quando ne tocchi uno
  function scarica(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (ab) { return new Promise(function (ok, ko) { contesto().decodeAudioData(ab, ok, ko); }); });
  }
  function prendiIndice() {
    if (indice) return Promise.resolve(indice);
    return fetch(BASE + 'audio/preascolto/indice.json?v=' + VERSIONE).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { indice = j; return j; });
  }
  function nn(i) { return (i < 10 ? '0' : '') + i; }
  function file(i) { return PRESET[i][4]; }   // il numero del file del preset i
  function eIntro(i) { return PRESET[i][4] === 0; }
  function eFrase(i) { return PRESET[i][5] === 1; }   // [31DIC2026] una frase intera su ogni tasto
  // volume medio (due canali) intorno a un punto del file, su 0,1 s
  function livello(buf, t) {
    var sr = buf.sampleRate, a = buf.getChannelData(0), b = buf.numberOfChannels > 1 ? buf.getChannelData(1) : a;
    var s0 = Math.max(0, Math.floor((t - 0.05) * sr)), s1 = Math.min(a.length, Math.floor((t + 0.05) * sr)), s = 0;
    for (var j = s0; j < s1; j++) s += a[j] * a[j] + b[j] * b[j];
    return Math.sqrt(s / Math.max(1, 2 * (s1 - s0)));
  }
  function carica(i) {
    if (dati[i]) return Promise.resolve(dati[i]);
    if (caricando[i]) return caricando[i];
    if (eIntro(i)) {   // l'Intro resta in memoria: e' uno solo e pesa poco
      caricando[i] = scarica(BASE + 'audio/preascolto/intro.mp3?v=' + VERSIONE).then(function (b) { fraseBuf[i] = b; dati[i] = { intro: true }; delete caricando[i]; return dati[i]; });
      caricando[i].catch(function () { delete caricando[i]; });
      return caricando[i];
    }
    if (eFrase(i)) {   // la frase intera serve ai tasti e al tasto FRASE: un file solo, resta in memoria
      caricando[i] = scarica(BASE + 'audio/preascolto/f' + nn(file(i)) + '.mp3?v=' + VERSIONE).then(function (b) { fraseBuf[i] = b; dati[i] = { sola: true }; delete caricando[i]; return dati[i]; });
      caricando[i].catch(function () { delete caricando[i]; });
      return caricando[i];
    }
    caricando[i] = Promise.all([prendiIndice(), scarica(BASE + 'audio/preascolto/p' + nn(file(i)) + '.mp3?v=' + VERSIONE)]).then(function (r) {
      var ind = r[0].preset[String(file(i))], buf = r[1], sr = buf.sampleRate, a = buf.getChannelData(0);
      var b = buf.numberOfChannels > 1 ? buf.getChannelData(1) : a;
      // il formato MP3 puo' spostare tutto di qualche millesimo: si misura dove parte davvero ogni nota e si prende lo spostamento tipico
      var sposti = [];
      ind.forEach(function (x) {
        var s0 = Math.max(0, Math.floor((x[0] - 0.08) * sr)), s1 = Math.min(a.length, Math.floor((x[0] + 0.12) * sr));
        for (var j = s0; j < s1; j++) { if (Math.abs(a[j]) > 0.0006 || Math.abs(b[j]) > 0.0006) { sposti.push(j / sr - x[0]); break; } }
      });
      sposti.sort(function (p, q) { return p - q; });
      var d = sposti.length ? sposti[Math.floor(sposti.length / 2)] : 0;
      var note = ind.map(function (x) { return { on: Math.max(0, x[0] + d - 0.002), off: x[1] + d, fine: Math.min(buf.duration, x[2] + d) }; });
      // quanto ci mette la nota di C3 ad arrivare al suo volume pieno: e' il tempo minimo di un tocco breve
      var c3 = note[Math.round((60 - PRIMA) / PASSO)], max = 0, liv = [];
      for (var t = c3.on; t < Math.min(c3.off, c3.on + 2); t += 0.02) { var l = livello(buf, t + 0.05); liv.push(l); if (l > max) max = l; }
      var minimo = 0.12;
      for (var k = 0; k < liv.length; k++) if (liv[k] >= max * 0.708) { minimo = k * 0.02 + 0.05; break; }
      minimo = Math.max(0.12, Math.min(0.8, minimo));
      var p = { buf: buf, note: note, minimo: minimo, finale: {} };
      dati[i] = p; delete caricando[i];
      ordine = ordine.filter(function (x) { return x !== i; }); ordine.push(i);
      while (ordine.length > PRESET_IN_MEMORIA) { var via = ordine.shift(); if (via !== attuale) delete dati[via]; else ordine.push(via); if (ordine.length <= PRESET_IN_MEMORIA) break; }
      return p;
    });
    caricando[i].catch(function () { delete caricando[i]; });
    return caricando[i];
  }
  function attualeDi(v) { return v.preset != null ? v.preset : attuale; }
  function togli(v) { var p = voci.indexOf(v); if (p >= 0) voci.splice(p, 1); }
  function suona(nota) {
    if (eIntro(attuale)) { if (! btnFrase.classList.contains('suona')) partiFrase(); return null; }   // un tasto qualunque fa partire l'Intro; mentre suona, gli altri tasti non lo fanno ricominciare
    var c = contesto(), pr = dati[attuale]; if (!c || !pr) return null;
    if (pr.sola) return suonaIntera(nota);
    nota = Math.max(PRIMA, Math.min(ULTIMA, nota));
    var k = Math.round((nota - PRIMA) / PASSO), base = PRIMA + k * PASSO, x = pr.note[k];
    var src = c.createBufferSource(); src.buffer = pr.buf;
    var rate = Math.pow(2, (nota - base) / 12); src.playbackRate.value = rate;
    var g = c.createGain(), t = c.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.004);
    src.connect(g); g.connect(uscita);
    src.start(t, x.on, x.fine - x.on);
    var v = { nota: nota, k: k, pr: pr, preset: attuale, src: src, g: g, t0: t, rate: rate, coda: null, rilasciata: false, fineSrc: false, fineCoda: true };
    src.onended = function () { v.fineSrc = true; if (v.fineCoda) togli(v); };
    voci.push(v);
    while (voci.length > MAX_VOCI) taglia(voci[0]);
    return v;
  }
  // [31DIC2026] una frase su ogni tasto, come nell'app: parte da capo, va fino in fondo anche se lasci il tasto, e un altro tasto prende il suo posto
  function suonaIntera(nota) {
    fermaFrase(); voci.slice().forEach(taglia);
    var src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; src.buffer = fraseBuf[attuale]; src.playbackRate.value = Math.pow(2, (nota - 60) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.004); src.connect(g); g.connect(uscita); src.start(t);
    var v = { nota: nota, preset: attuale, src: src, g: g, t0: t, coda: null, rilasciata: true }; src.onended = function () { togli(v); }; voci.push(v); return v;
  }
  // il tasto si lascia: si passa alla coda vera della nota, registrata dall'app
  // (subito = scivolando da un tasto all'altro: niente tempo minimo, come su una tastiera vera)
  function rilascia(v, subito) {
    if (!v || v.rilasciata || !ctx) return;
    v.rilasciata = true;
    var pr = v.pr, x = pr.note[v.k];
    var tr = Math.max(ctx.currentTime, subito ? 0 : v.t0 + pr.minimo);   // un tocco breve: la nota arriva almeno al suo volume pieno
    var pos = x.on + (tr - v.t0) * v.rate;                   // il punto del file a cui e' arrivata la nota
    if (pos >= x.off - 0.03) return;                         // e' gia' nella sua coda vera: va avanti da sola
    var tau = PRESET[attualeDi(v)][3];
    if (tau) {
      // [20DIC2026] RILASCIO CONTINUO (preset misurati contro l'app vera): la nota va avanti e scende con il rilascio del preset,
      // come fa l'app; quando il file arriva alla coda registrata a 4 s, quella scende gia' da sola e il volume resta fermo
      var dopo = Math.max(0, (x.off - pos) / v.rate);
      try { v.g.gain.cancelScheduledValues(tr); v.g.gain.setValueAtTime(1, tr); v.g.gain.setTargetAtTime(0, tr, tau);
            v.g.gain.setValueAtTime(Math.exp(-dopo / tau), tr + dopo); } catch (e) {}
      return;
    }
    if (pr.finale[v.k] == null) pr.finale[v.k] = livello(pr.buf, x.off - 0.06);
    var ora = livello(pr.buf, pos), serve = ora / Math.max(1e-9, pr.finale[v.k]);
    if (serve > 16) {
      // la nota registrata a 4 s si era gia' quasi spenta da sola (pizzicati, campane, bassi): la nota si chiude con il rilascio
      // del preset, come fa l'app, e intanto entra la coda registrata (riverbero ed eco del preset), alzata fino a 36 dB
      var T = Math.max(0.08, Math.min(4, PRESET[attualeDi(v)][2]));
      try { v.g.gain.setValueAtTime(1, tr); v.g.gain.setTargetAtTime(0, tr, T / 6.9); v.src.stop(tr + T + 0.05); } catch (e) {}
      var alza = Math.min(serve, 64), cd = ctx.createBufferSource(), gd = ctx.createGain(), durataD = (x.fine - x.off) / v.rate;
      cd.buffer = pr.buf; cd.playbackRate.value = v.rate;
      gd.gain.setValueAtTime(0, tr); gd.gain.linearRampToValueAtTime(alza, tr + Math.min(T, durataD * 0.5));
      gd.gain.setValueAtTime(alza, tr + Math.min(T, durataD * 0.5) + (durataD - Math.min(T, durataD * 0.5)) * 0.67);
      gd.gain.linearRampToValueAtTime(0, tr + durataD);
      cd.connect(gd); gd.connect(uscita); cd.start(tr, x.off, x.fine - x.off);
      v.coda = { src: cd, g: gd }; v.fineCoda = false;
      cd.onended = function () { v.fineCoda = true; if (v.fineSrc) togli(v); };
      return;
    }
    var rapporto = Math.max(0.1, serve), xf = Math.abs(20 * Math.log10(rapporto)) < 4 ? 0.08 : 0.12;
    var coda = ctx.createBufferSource(); coda.buffer = pr.buf; coda.playbackRate.value = v.rate;
    var gc = ctx.createGain(), su = new Float32Array(33), giu = new Float32Array(33);
    for (var j = 0; j <= 32; j++) { su[j] = rapporto * Math.sin(j / 32 * Math.PI / 2); giu[j] = Math.cos(j / 32 * Math.PI / 2); }   // dissolvenza incrociata a potenza costante
    gc.gain.setValueCurveAtTime(su, tr, xf);
    coda.connect(gc); gc.connect(uscita);
    coda.start(tr, x.off, x.fine - x.off);
    if (rapporto > 2) {   // coda alzata di volume (nota che si spegneva da sola): si chiude dolcemente nell'ultimo terzo
      var durata = (x.fine - x.off) / v.rate, tf = tr + xf + Math.max(0, durata - xf) * 0.67;
      gc.gain.setValueAtTime(rapporto, tf); gc.gain.linearRampToValueAtTime(0, tr + durata);
    }
    v.coda = { src: coda, g: gc }; v.fineCoda = false;
    coda.onended = function () { v.fineCoda = true; if (v.fineSrc) togli(v); };
    try { v.g.gain.setValueCurveAtTime(giu, tr, xf); v.src.stop(tr + xf + 0.02); } catch (e) {}
  }
  // spegne subito (cambio di preset, troppe note insieme)
  function taglia(v) {
    if (!v || !ctx) return;
    var t = ctx.currentTime; v.rilasciata = true;
    [[v.src, v.g], v.coda ? [v.coda.src, v.coda.g] : null].forEach(function (s) {
      if (!s) return;
      try { s[1].gain.cancelScheduledValues(t); s[1].gain.setValueAtTime(s[1].gain.value, t); s[1].gain.linearRampToValueAtTime(0, t + 0.05); s[0].stop(t + 0.07); } catch (e) {}
    });
    togli(v);
  }
  function fermaTutto() { voci.slice().forEach(taglia); Object.keys(tasti).forEach(function (n) { tasti[n].classList.remove('giu'); }); dita = {}; }

  /* ---------- preset ---------- */
  function mostra(i) {
    attuale = i;
    dBanco.textContent = PRESET[i][0]; dNome.textContent = PRESET[i][1];
    Array.prototype.forEach.call(griglia.querySelectorAll('button'), function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); b.classList.toggle('attivo', j === i); });
    fermaFrase(); fermaTutto(); btnFrase.lastChild.textContent = ' ' + (eIntro(i) ? T.scrittaIntro : T.scrittaFrase);
    var pronto = eIntro(i) ? T.introPronto : T.suona; radice.classList.remove('carica');
    if (!avviato || dati[i]) { dStato.textContent = pronto; return; }
    dStato.textContent = T.carico; radice.classList.add('carica');
    carica(i).then(function () { if (attuale === i) { if (! frase) dStato.textContent = pronto; radice.classList.remove('carica'); } })
      .catch(function () { if (attuale === i) { dStato.textContent = T.errore; radice.classList.remove('carica'); } });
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
  var giro = 0;
  function fermaFrase() {
    giro++;
    if (frase) { try { frase.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); frase.src.stop(ctx.currentTime + 0.3); } catch (e) {} frase = null; }
    btnFrase.classList.remove('suona'); btnFrase.querySelector('span').textContent = '\u25B6'; btnFrase.setAttribute('aria-label', eIntro(attuale) ? T.intro : T.frase); if (eIntro(attuale)) dStato.textContent = T.introPronto;
  }
  btnFrase.addEventListener('click', function () { sveglia(); if (frase || btnFrase.classList.contains('suona')) { fermaFrase(); return; } partiFrase(); });
  function partiFrase() {
    var i = attuale, mio = ++giro; if (eFrase(i)) voci.slice().forEach(taglia); btnFrase.classList.add('suona'); btnFrase.querySelector('span').textContent = '\u25A0'; btnFrase.setAttribute('aria-label', T.ferma);
    if (eIntro(i) && ! fraseBuf[i]) dStato.textContent = T.carico;
    var p = fraseBuf[i] ? Promise.resolve(fraseBuf[i]) : eIntro(i) ? carica(i).then(function () { return fraseBuf[i]; }) : scarica(BASE + 'audio/preascolto/f' + nn(file(i)) + '.mp3?v=' + VERSIONE).then(function (b) {
      fraseBuf[i] = b; fraseOrdine.push(i);
      while (fraseOrdine.length > FRASI_IN_MEMORIA) delete fraseBuf[fraseOrdine.shift()];
      return b;
    });
    p.then(function (buf) {
      if (mio !== giro || attuale !== i) return;
      var src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.connect(g); g.connect(uscita); src.start();
      frase = { src: src, g: g }; src.onended = function () { if (frase && frase.src === src) fermaFrase(); }; if (eIntro(i)) dStato.textContent = T.introSuona;
    }).catch(function () { if (mio !== giro) return; fermaFrase(); dStato.textContent = T.erroreFrase; });
  }

  /* ---------- mouse, dita, penna: si suona anche trascinando ---------- */
  var dita = {};   // pointerId -> { nota, voce }
  function notaSotto(x, y) {
    var el = document.elementFromPoint(x, y);
    while (el && el !== tastiera && !(el.dataset && el.dataset.nota)) el = el.parentNode;
    return el && el.dataset && el.dataset.nota ? +el.dataset.nota : null;
  }
  function premi(id, nota) {
    var d = dita[id]; if (d && d.nota === nota) return;
    if (d) { rilascia(d.voce, true); if (tasti[d.nota] && !altroTiene(id, d.nota)) tasti[d.nota].classList.remove('giu'); }
    if (nota == null) { delete dita[id]; return; }
    dita[id] = { nota: nota, voce: suona(nota) }; tasti[nota].classList.add('giu');
  }
  function altroTiene(id, nota) { for (var k in dita) if (k != id && dita[k].nota === nota) return true; for (var t in tasto) if (tasto[t] === nota) return true; return false; }
  function lascia(id) { var d = dita[id]; if (!d) return; rilascia(d.voce); delete dita[id]; if (tasti[d.nota] && !altroTiene(id, d.nota)) tasti[d.nota].classList.remove('giu'); }
  tastiera.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button > 0) return;
    if (!avviato || (!dati[attuale] && !caricando[attuale])) { sveglia(); mostra(attuale); }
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
    if (k === 'z' || k === 'x') { ottava = Math.max(-2, Math.min(2, ottava + (k === 'z' ? -1 : 1))); dStato.textContent = T.ottava + (ottava > 0 ? '+' : '') + ottava; e.preventDefault(); return; }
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
  function avvia() { if (avviato && dati[attuale]) return; avviato = true; contesto(); mostra(attuale); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (v) { if (v.some(function (x) { return x.isIntersecting; })) { avvia(); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(radice);
  } else avvia();
})();
