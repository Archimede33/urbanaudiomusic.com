/* Urban Audio Music - illustrazioni in movimento del sito (versione 4).
   Ogni disegno rifa' quello che fa l'app, con le sue formule e i suoi colori:
   - busVivo: i sei bus dell'equalizzatore (INST 1, INST 2, OSC, DRUM, ALL, PAULI), ognuno con la sua ORBIT;
     i percorsi sono quelli di ORBIT MOTION nell'app (ORBIT, SPIRAL, VOCAL, INF, LFO SIN, PULSE);
   - vivoDrift, vivoGlue, vivoSc: come lavorano DRIFT, D-GLUE e SC (tempi dello SC come nell'app: 0,5 ms e 145 ms);
   - analyzerVivo: il 3D ANALYZER (oscilloscopio, filtro a 4 poli, inviluppi del filtro e del volume)
     con le formule di disegno dell'app e un dito che trascina;
   - xyVivo: la pagina XY PAD (CUTOFF e RESONANCE del layer 1, scala del CUTOFF come nell'app).
   Si muovono solo quando sono sullo schermo; con "riduci movimento" restano fermi. Nessun suono: sono disegni. */
(function () {
  "use strict";
  var fermo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  var TAU = Math.PI * 2;
  var disegni = [];

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rr(ctx, x, y, w, h, r) {   // rettangolo con gli angoli tondi (anche dove roundRect non c'e')
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function alfa(hex, a) {   // "#rrggbb" -> rgba con trasparenza
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  // ------------------------------------------------------------------ motore comune
  function registra(id, altezza, disegna, t0) {
    var cv = document.getElementById(id);
    if (!cv || !cv.getContext) return;
    var d = { cv: cv, ctx: cv.getContext("2d"), W: 0, H: 0, altezza: altezza, disegna: disegna, t0: t0 || 0, visibile: false, s: {} };
    disegni.push(d);
    misura(d);
    d.disegna(d, d.t0, true);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        d.visibile = e[0].isIntersecting;
        if (d.visibile) avvia();
      }, { rootMargin: "80px" }).observe(cv);
    } else { d.visibile = true; avvia(); }
  }
  function misura(d) {
    var r = d.cv.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    d.W = Math.max(220, Math.round(r.width));
    d.H = Math.max(60, Math.round(d.altezza(d.W)));
    d.cv.style.height = d.H + "px";
    d.cv.width = Math.round(d.W * dpr); d.cv.height = Math.round(d.H * dpr);
    d.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  var idGiro = 0, inizio = null, ultimo = 0;
  function giro(ora) {
    idGiro = 0;
    if (inizio === null) inizio = ora;
    var qualcuno = false;
    for (var i = 0; i < disegni.length; i++) if (disegni[i].visibile) qualcuno = true;
    if (!qualcuno) { inizio = null; return; }
    if (ora - ultimo >= 33) {
      ultimo = ora;
      var t = (ora - inizio) / 1000;
      for (var k = 0; k < disegni.length; k++) {
        var d = disegni[k];
        if (d.visibile) d.disegna(d, d.t0 + t, false);
      }
    }
    idGiro = requestAnimationFrame(giro);
  }
  function avvia() { if (!fermo && !idGiro) idGiro = requestAnimationFrame(giro); }
  var attesa = 0;
  window.addEventListener("resize", function () {
    clearTimeout(attesa);
    attesa = setTimeout(function () {
      for (var i = 0; i < disegni.length; i++) { var d = disegni[i]; misura(d); d.s = {}; d.disegna(d, d.t0, true); }
    }, 140);
  });

  // ------------------------------------------------------------------ ORBIT MOTION (formule dell'app)
  // sh: 0 ORBIT, 1 SPIRAL, 2 VOCAL, 3 INF, 5 LFO SIN, 7 PULSE
  function orbita(sh, ph, br, cx, cy, dx, dy) {
    var a = ph * TAU, ox = 0, oy = 0, f = ph - Math.floor(ph);
    if (sh === 0) { ox = Math.cos(a) * dx; oy = Math.sin(a) * dy; }
    else if (sh === 1) { var b = 0.16 + 0.84 * (0.5 - 0.5 * Math.cos(br * TAU)); ox = Math.cos(a) * dx * b; oy = Math.sin(a) * dy * b; }
    else if (sh === 2) { ox = Math.sin(a) * dx; oy = (Math.sin(a * 0.5) * Math.cos(a * 0.5) * 1.4 + 0.35 * Math.cos(a)) * dy; }
    else if (sh === 3) { ox = Math.sin(a) * dx; oy = Math.sin(2 * a) * dy * 0.85; }
    else if (sh === 5) { ox = (f * 2 - 1) * dx; oy = Math.sin(a) * dy; }
    else if (sh === 7) { ox = Math.sin(a) * dx * 0.65; oy = (f < 0.5 ? 1 : -1) * dy; }
    return { x: clamp(cx + ox, 0.02, 0.98), y: clamp(cy + oy, 0.02, 0.98) };
  }
  // campana (peaking, formule RBJ) in dB
  function campana(f, f0, g, q) {
    if (Math.abs(g) < 0.01) return 0;
    var FS = 48000, A = Math.pow(10, g / 40), w0 = TAU * f0 / FS, al = Math.sin(w0) / (2 * q), c0 = Math.cos(w0);
    var b0 = 1 + al * A, b1 = -2 * c0, b2 = 1 - al * A, a0 = 1 + al / A, a1 = -2 * c0, a2 = 1 - al / A;
    var w = TAU * f / FS, cw = Math.cos(w), sw = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    var nr = b0 + b1 * cw + b2 * c2, ni = -(b1 * sw + b2 * s2);
    var dr = a0 + a1 * cw + a2 * c2, di = -(a1 * sw + a2 * s2);
    return 10 * Math.log10((nr * nr + ni * ni) / (dr * dr + di * di));
  }

  // ------------------------------------------------------------------ 1. i sei bus dell'equalizzatore
  // colori dei bus come nell'app (gli stessi di EQ, AMP e RIBBON)
  var BUS = [
    { nome: "INST 1", col: "#00e5ff", perc: "SPIRAL",  sh: 1, giri: 0.24, banda: 2, cx: 0.50, cy: 0.50, dx: 0.26, dy: 0.40,
      fisse: [[70, 1.5, 0.9], [220, -1.2, 1.1], [700, 0, 1.4], [2200, 1.5, 1.0], [6000, 0.8, 1.0], [12000, 2.5, 0.8]] },
    { nome: "INST 2", col: "#e040fb", perc: "ORBIT",   sh: 0, giri: 0.20, banda: 1, cx: 0.30, cy: 0.52, dx: 0.16, dy: 0.36,
      fisse: [[55, 3.5, 0.9], [160, 0, 1.4], [500, -2.0, 1.2], [1500, 1.0, 1.0], [5000, -1.0, 1.0], [11000, -2.5, 0.8]] },
    { nome: "OSC",    col: "#38bdf8", perc: "INF",     sh: 3, giri: 0.16, banda: 3, cx: 0.62, cy: 0.50, dx: 0.20, dy: 0.40,
      fisse: [[90, -1.5, 0.9], [300, 1.0, 1.0], [900, -1.0, 1.1], [2600, 0, 1.4], [7000, 2.0, 1.0], [13000, 1.0, 0.8]] },
    { nome: "DRUM",   col: "#ff9f1c", perc: "PULSE",   sh: 7, giri: 0.50, banda: 1, cx: 0.28, cy: 0.50, dx: 0.12, dy: 0.30,
      fisse: [[60, 4.0, 0.9], [180, 0, 1.4], [450, -3.0, 1.1], [1800, 0.5, 1.0], [5500, 2.0, 1.0], [12500, 3.0, 0.8]] },
    { nome: "ALL",    col: "#e2e8f0", perc: "LFO SIN", sh: 5, giri: 0.12, banda: 4, cx: 0.55, cy: 0.50, dx: 0.30, dy: 0.32,
      fisse: [[50, 2.0, 0.8], [250, -0.8, 1.0], [800, -0.5, 1.0], [2500, 0.5, 1.0], [7000, 0, 1.4], [13000, 2.5, 0.8]] },
    { nome: "PAULI",  col: "#ff3b30", perc: "VOCAL",   sh: 2, giri: 0.22, banda: 3, cx: 0.55, cy: 0.52, dx: 0.22, dy: 0.40,
      fisse: [[110, -2.0, 0.9], [400, 1.0, 1.0], [1200, 0.5, 1.0], [3000, 0, 1.4], [6500, 2.0, 1.0], [12000, 1.0, 0.8]] }
  ];
  var GMAX = 12;
  function busAltezza(W) {
    var col = W >= 820 ? 3 : 2, righe = 6 / col, gap = W >= 520 ? 14 : 10;
    var cw = (W - gap * (col - 1)) / col;
    var ch = clamp(cw * 0.56, 118, 190);
    return righe * ch + gap * (righe - 1);
  }
  function disegnaBus(d, t) {
    var ctx = d.ctx, W = d.W, H = d.H;
    var col = W >= 820 ? 3 : 2, righe = 6 / col, gap = W >= 520 ? 14 : 10;
    var cw = (W - gap * (col - 1)) / col, ch = (H - gap * (righe - 1)) / righe;
    var piccolo = cw < 230;
    ctx.clearRect(0, 0, W, H);
    if (!d.s.scie) d.s.scie = [[], [], [], [], [], []];
    for (var i = 0; i < 6; i++) {
      var b = BUS[i], cxp = (i % col) * (cw + gap), cyp = Math.floor(i / col) * (ch + gap);
      // la cella
      var g = ctx.createLinearGradient(0, cyp, 0, cyp + ch);
      g.addColorStop(0, "#10182b"); g.addColorStop(1, "#0a0f1c");
      rr(ctx, cxp + 0.5, cyp + 0.5, cw - 1, ch - 1, 12); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = alfa(b.col, 0.38); ctx.lineWidth = 1; ctx.stroke();
      // il tasto del bus, come nell'app
      ctx.font = "700 " + (piccolo ? 11 : 12) + "px " + FONT;
      var tw = ctx.measureText(b.nome).width, px0 = cxp + 10, py0 = cyp + 9, ph = piccolo ? 20 : 22;
      rr(ctx, px0, py0, tw + 20, ph, 6); ctx.fillStyle = alfa(b.col, 0.16); ctx.fill();
      ctx.strokeStyle = b.col; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = b.col; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(b.nome, px0 + 10, py0 + ph / 2 + 0.5);
      ctx.font = "600 " + (piccolo ? 10 : 11) + "px " + FONT; ctx.textAlign = "right";
      ctx.fillStyle = "rgba(154, 171, 202, 0.9)";
      ctx.fillText((piccolo ? "" : "ORBIT \u00B7 ") + b.perc, cxp + cw - 10, py0 + ph / 2 + 0.5);
      // il grafico
      var gx = cxp + 10, gy = py0 + ph + 8, gw = cw - 20, gh = cyp + ch - 10 - gy;
      ctx.save(); rr(ctx, gx, gy, gw, gh, 7); ctx.fillStyle = "#060a14"; ctx.fill(); ctx.clip();
      var fq = [100, 1000, 10000];
      ctx.strokeStyle = "rgba(56, 120, 200, 0.14)"; ctx.lineWidth = 1;
      for (var k = 0; k < fq.length; k++) {
        var xx = Math.round(gx + Math.log(fq[k] / 20) / Math.log(1000) * gw) + 0.5;
        ctx.beginPath(); ctx.moveTo(xx, gy); ctx.lineTo(xx, gy + gh); ctx.stroke();
      }
      var y0 = Math.round(gy + gh / 2) + 0.5;
      ctx.strokeStyle = "rgba(120, 170, 230, 0.26)"; ctx.beginPath(); ctx.moveTo(gx, y0); ctx.lineTo(gx + gw, y0); ctx.stroke();
      // la banda che si muove: frequenza = 20 Hz x 1000^x, guadagno = (y - 0,5) x 20 dB
      var fase = t * b.giri + i * 0.17, p = orbita(b.sh, fase, fase * 0.22, b.cx, b.cy, b.dx, b.dy);
      var fm = 20 * Math.pow(1000, p.x), gm = (p.y - 0.5) * 20;
      var bande = b.fisse.slice(); bande[b.banda] = [fm, gm, 1.4];
      var pts = [];
      for (var x = 0; x <= gw; x += 3) {
        var f = 20 * Math.pow(1000, x / gw), somma = 0;
        for (var j = 0; j < 6; j++) somma += campana(f, bande[j][0], bande[j][1], bande[j][2]);
        pts.push([gx + x, gy + gh / 2 - clamp(somma, -GMAX, GMAX) / GMAX * (gh / 2 - 6)]);
      }
      var rg = ctx.createLinearGradient(0, gy, 0, gy + gh);
      rg.addColorStop(0, alfa(b.col, 0.22)); rg.addColorStop(0.5, alfa(b.col, 0.10)); rg.addColorStop(1, alfa(b.col, 0.22));
      ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(pts[0][0], y0);
      for (var m = 0; m < pts.length; m++) ctx.lineTo(pts[m][0], pts[m][1]);
      ctx.lineTo(pts[pts.length - 1][0], y0); ctx.closePath(); ctx.fill();
      ctx.shadowColor = alfa(b.col, 0.6); ctx.shadowBlur = 8;
      ctx.strokeStyle = b.col; ctx.lineWidth = 2; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (var n = 1; n < pts.length; n++) ctx.lineTo(pts[n][0], pts[n][1]);
      ctx.stroke(); ctx.shadowBlur = 0;
      // la scia e il pallino della banda
      var nx = gx + p.x * gw, ny = gy + gh / 2 - clamp(gm, -GMAX, GMAX) / GMAX * (gh / 2 - 6);
      var sc = d.s.scie[i];
      if (sc.length && (Math.abs(sc[sc.length - 1][0] - nx) > gw * 0.5 || Math.abs(sc[sc.length - 1][1] - ny) > gh * 0.3)) sc.length = 0;   // LFO SIN riparte da sinistra, PULSE salta
      sc.push([nx, ny]); if (sc.length > 34) sc.shift();
      for (var q = 1; q < sc.length; q++) {
        var a = q / sc.length;
        ctx.strokeStyle = alfa(b.col, a * 0.5); ctx.lineWidth = 1 + a * 1.6;
        ctx.beginPath(); ctx.moveTo(sc[q - 1][0], sc[q - 1][1]); ctx.lineTo(sc[q][0], sc[q][1]); ctx.stroke();
      }
      var gl = ctx.createRadialGradient(nx, ny, 0, nx, ny, 16);
      gl.addColorStop(0, alfa(b.col, 0.45)); gl.addColorStop(1, alfa(b.col, 0));
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(nx, ny, 16, 0, TAU); ctx.fill();
      ctx.fillStyle = "#070b12"; ctx.beginPath(); ctx.arc(nx, ny, 6.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = b.col; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(nx, ny, 2.2, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  // ------------------------------------------------------------------ 2. DRIFT, D-GLUE, SC
  function tesseraAltezza() { return 96; }
  function fondoTessera(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    rr(ctx, 0.5, 0.5, W - 1, H - 1, 10); ctx.fillStyle = "#060a14"; ctx.fill();
    ctx.strokeStyle = "rgba(56, 120, 200, 0.18)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = "rgba(120, 170, 230, 0.18)";
    ctx.beginPath(); ctx.moveTo(10, Math.round(H / 2) + 0.5); ctx.lineTo(W - 10, Math.round(H / 2) + 0.5); ctx.stroke();
  }
  // DRIFT: la stessa onda, con altezza e volume che si spostano piano (qui ingranditi per vederli)
  function disegnaDrift(d, t) {
    var ctx = d.ctx, W = d.W, H = d.H, c = "#00e5ff";
    fondoTessera(ctx, W, H);
    var giri = 3.2, scorre = t * 0.35;
    var spost = 0.05 * Math.sin(t * 0.61) + 0.03 * Math.sin(t * 1.37 + 1.1);     // intonazione che scivola
    var vol = 1 + 0.10 * Math.sin(t * 0.43 + 2.0) + 0.05 * Math.sin(t * 1.9);   // volume che respira
    var A = (H / 2 - 12);
    ctx.setLineDash([3, 4]); ctx.strokeStyle = "rgba(154, 171, 202, 0.35)"; ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = 10; x <= W - 10; x += 2) { var u = (x - 10) / (W - 20); var y = H / 2 - Math.sin(TAU * (u * giri - scorre)) * A * 0.92; if (x === 10) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.shadowColor = alfa(c, 0.6); ctx.shadowBlur = 8; ctx.strokeStyle = c; ctx.lineWidth = 2;
    ctx.beginPath();
    for (var x2 = 10; x2 <= W - 10; x2 += 2) { var u2 = (x2 - 10) / (W - 20); var y2 = H / 2 - Math.sin(TAU * (u2 * giri * (1 + spost) - scorre)) * A * 0.92 * vol; if (x2 === 10) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2); }
    ctx.stroke(); ctx.shadowBlur = 0;
  }
  // un giro di batteria a 120 BPM: cassa sui quarti, rullante sul 2 e sul 4, charleston sugli ottavi
  function batteria(tempo) {
    var b = tempo * 2, q = b - Math.floor(b), ott = b * 2 - Math.floor(b * 2), n = Math.floor(b);
    var cassa = Math.exp(-q / 0.09);
    var rull = (n % 2 === 1) ? 0.75 * Math.exp(-q / 0.06) : 0;
    var hat = 0.35 * Math.exp(-ott / 0.03);
    return Math.min(1.25, cassa + rull + hat);
  }
  // D-GLUE: le punte si arrotondano e il corpo viene avanti (compressione morbida piu' un po' di calore)
  function disegnaGlue(d, t) {
    var ctx = d.ctx, W = d.W, H = d.H, c = "#ff9f1c";
    fondoTessera(ctx, W, H);
    var finestra = 2.0, A = H / 2 - 10, passo = 3;
    for (var x = 10; x <= W - 10; x += passo) {
      var tau = t - finestra + (x - 10) / (W - 20) * finestra;
      var e = batteria(tau);
      var crudo = e / 1.25;
      var unito = Math.tanh(1.9 * crudo) / Math.tanh(1.9);   // stesso picco, piu' corpo
      var hC = crudo * A, hU = unito * A * 0.9;
      ctx.fillStyle = "rgba(154, 171, 202, 0.22)";
      ctx.fillRect(x, H / 2 - hC, passo - 1, hC * 2);
      ctx.fillStyle = alfa(c, 0.85);
      ctx.fillRect(x, H / 2 - hU, passo - 1, hU * 2);
    }
  }
  // SC: a ogni colpo di KICK il bus scende subito (0,5 ms) e risale in 145 ms, come nell'app
  function disegnaSc(d, t) {
    var ctx = d.ctx, W = d.W, H = d.H, c = "#00e5ff", k = "#ff9f1c";
    fondoTessera(ctx, W, H);
    var finestra = 2.0, A = H / 2 - 14, passo = 2;
    ctx.fillStyle = alfa(c, 0.75);
    for (var x = 10; x <= W - 10; x += passo) {
      var tau = t - finestra + (x - 10) / (W - 20) * finestra;
      var dal = (tau * 2 - Math.floor(tau * 2)) / 2;   // secondi dall'ultima cassa (120 BPM)
      var giu = 1 - 0.78 * Math.exp(-dal / 0.145);
      var onda = 0.55 + 0.45 * Math.abs(Math.sin(tau * 37.0) * Math.cos(tau * 11.0));
      var h = A * giu * onda;
      ctx.fillRect(x, H / 2 - h, passo - 0.6, h * 2);
    }
    // i colpi di cassa, in basso
    for (var bt = Math.ceil((t - finestra) * 2) / 2; bt <= t; bt += 0.5) {
      var xx = 10 + (bt - (t - finestra)) / finestra * (W - 20);
      ctx.fillStyle = k; rr(ctx, xx - 3, H - 11, 6, 6, 2); ctx.fill();
      ctx.strokeStyle = alfa(k, 0.35); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(Math.round(xx) + 0.5, 8); ctx.lineTo(Math.round(xx) + 0.5, H - 13); ctx.stroke();
    }
  }

  // ------------------------------------------------------------------ 3. il 3D ANALYZER
  var CIANO = "#00e5ff", MAGENTA = "#e040fb";
  function anAltezza(W) { return W >= 900 ? 320 : (W >= 600 ? 270 : 236); }
  function fmtMs(ms) { return ms < 10 ? ms.toFixed(2) + "ms" : Math.round(ms) + "ms"; }
  // curva laser a tre strati, come draw3DLaserCurve nell'app
  function laser(ctx, pts, col, riempi, base, top, bottom) {
    if (riempi) {
      var vg = ctx.createLinearGradient(0, top, 0, bottom);
      vg.addColorStop(0, alfa(col, 0.36)); vg.addColorStop(1, alfa(col, 0.01));
      ctx.fillStyle = vg; ctx.beginPath(); ctx.moveTo(pts[0][0], base);
      for (var i = 0; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[pts.length - 1][0], base); ctx.closePath(); ctx.fill();
    }
    function traccia(dy) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1] + dy); for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1] + dy); }
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    traccia(3); ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 3.5; ctx.stroke();
    traccia(0); ctx.strokeStyle = alfa(col, 0.18); ctx.lineWidth = 6.5; ctx.stroke();
    ctx.strokeStyle = alfa(col, 0.75); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.92)"; ctx.lineWidth = 0.95; ctx.stroke();
  }
  function nodo3d(ctx, x, y, col) {
    ctx.fillStyle = alfa(col, 0.35); ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x, y, 1.5, 0, TAU); ctx.fill();
  }
  function dito(ctx, x, y, premuto) {   // il dito che tocca lo schermo (solo nel disegno)
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 10;
    ctx.fillStyle = premuto ? "rgba(255,255,255,0.20)" : "rgba(255,255,255,0.12)";
    ctx.beginPath(); ctx.arc(x, y, 17, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  function liscio(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  // le viste, una dopo l'altra (in secondi)
  var VISTE = [
    { tipo: "osc", dura: 5.5 },
    { tipo: "vcf", dura: 6.0 },
    { tipo: "fenv", dura: 6.5 },
    { tipo: "aenv", dura: 6.5 }
  ];
  var CICLO = 0; for (var vv = 0; vv < VISTE.length; vv++) CICLO += VISTE[vv].dura;
  function disegnaAnalyzer(d, t) {
    var ctx = d.ctx, W = d.W, H = d.H;
    var tc = ((t % CICLO) + CICLO) % CICLO, vi = 0, tv = tc;
    while (tv >= VISTE[vi].dura) { tv -= VISTE[vi].dura; vi++; }
    var v = VISTE[vi], u = tv / v.dura;
    var titolo, telem, monCol = CIANO;
    ctx.clearRect(0, 0, W, H);
    // pannello e titolo, come nel rack
    var pg = ctx.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, "#0e1527"); pg.addColorStop(1, "#090e1a");
    rr(ctx, 0.5, 0.5, W - 1, H - 1, 12); ctx.fillStyle = pg; ctx.fill();
    // lo schermo
    var scr = { x: 12, y: 34, w: W - 24, h: H - 46 };
    var plot = { x: scr.x + 14, y: scr.y + 10 + 18, w: scr.w - 28, h: scr.h - 20 - 18 - 6 };
    var col = (v.tipo === "aenv") ? MAGENTA : CIANO;   // HYB: inviluppo del filtro ciano, del volume magenta
    ctx.strokeStyle = alfa(monCol, 0.55); ctx.lineWidth = 1; rr(ctx, 0.5, 0.5, W - 1, H - 1, 12); ctx.stroke();
    ctx.fillStyle = "#000000"; rr(ctx, scr.x - 2.5, scr.y - 2.5, scr.w + 5, scr.h + 5, 8); ctx.fill();
    var bg = ctx.createRadialGradient(scr.x + scr.w / 2, scr.y + scr.h / 2 - 10, 0, scr.x + scr.w / 2, scr.y + scr.h / 2 - 10, Math.max(scr.w, scr.h) * 0.62);
    bg.addColorStop(0, "#0a1a30"); bg.addColorStop(1, "#02040a");
    rr(ctx, scr.x, scr.y, scr.w, scr.h, 6); ctx.fillStyle = bg; ctx.fill();
    ctx.save(); rr(ctx, scr.x, scr.y, scr.w, scr.h, 6); ctx.clip();
    // griglia 12 x 6 e tacche millimetriche
    ctx.strokeStyle = alfa(monCol, 0.08); ctx.lineWidth = 1;
    for (var gx = 0; gx <= 12; gx++) { var xg = Math.round(plot.x + plot.w * gx / 12) + 0.5; ctx.beginPath(); ctx.moveTo(xg, plot.y); ctx.lineTo(xg, plot.y + plot.h); ctx.stroke(); }
    for (var gy = 0; gy <= 6; gy++) { var yg = Math.round(plot.y + plot.h * gy / 6) + 0.5; ctx.beginPath(); ctx.moveTo(plot.x, yg); ctx.lineTo(plot.x + plot.w, yg); ctx.stroke(); }
    ctx.strokeStyle = alfa(monCol, 0.28); ctx.lineWidth = 0.7;
    for (var tx = 0; tx <= plot.w; tx += 4) { var mj = (tx % 16 === 0); ctx.beginPath(); ctx.moveTo(plot.x + tx, plot.y + plot.h); ctx.lineTo(plot.x + tx, plot.y + plot.h + (mj ? 4.5 : 2.2)); ctx.stroke(); }
    for (var ty = 0; ty <= plot.h; ty += 4) { var mj2 = (ty % 16 === 0); ctx.beginPath(); ctx.moveTo(plot.x - (mj2 ? 4.5 : 2.2), plot.y + ty); ctx.lineTo(plot.x, plot.y + ty); ctx.stroke(); }

    var pts = [], bottom = plot.y + plot.h, dX = -1, dY = -1, premuto = false;
    if (v.tipo === "osc") {
      titolo = "3D ANALYZER: REAL-TIME OSCILLOSCOPE";
      telem = "3D OSCILLOSCOPE LIVE   |   VOICES: 6 / 32";
      var cy = plot.y + plot.h / 2, resp = 0.78 + 0.22 * Math.sin(t * 1.3);
      for (var i = 0; i < 200; i++) {
        var s = i / 200, fz = t * 0.9;
        var val = 0.52 * Math.sin(TAU * (s * 3 + fz)) + 0.24 * Math.sin(TAU * (s * 6 + fz * 1.9) + 0.7) + 0.12 * Math.sin(TAU * (s * 9 + fz * 2.7) + 1.9) + 0.06 * Math.sin(TAU * (s * 15 - fz * 1.3));
        pts.push([plot.x + i * (plot.w / 200), cy - clamp(val * resp, -1, 1) * (plot.h * 0.44)]);
      }
      laser(ctx, pts, CIANO, true, cy, plot.y, bottom);
    } else if (v.tipo === "vcf") {
      titolo = "3D ANALYZER: 4-POLE VCF RESPONSE";
      // il dito trascina: CUTOFF in orizzontale, RES in verticale
      var k = liscio((u - 0.08) / 0.84);
      var cn = 0.22 + 0.56 * (0.5 - 0.5 * Math.cos(k * TAU));
      var cut = 40 * Math.pow(18000 / 40, cn), res = 2.2 + 5.6 * Math.sin(k * Math.PI);
      telem = "CUT " + Math.round(cut) + " Hz   |   RES " + res.toFixed(1) + "   |   DRV 1.0   |   KEY 30%";
      var cutNorm = clamp(Math.log(cut / 40) / Math.log(18000 / 40), 0.04, 0.96), resNorm = clamp(res / 10, 0, 1);
      var pkX = plot.x + cutNorm * plot.w, pkY = plot.y + plot.h / 2;
      for (var j = 0; j <= 160; j++) {
        var uu = j / 160, ratio = Math.pow(2, (uu - cutNorm) * 7.5);
        var mag = 1 / Math.sqrt(1 + Math.pow(ratio, 4));
        var peak = resNorm * 0.95 * Math.exp(-Math.pow((uu - cutNorm) * 14, 2));
        var yN = clamp(mag * 0.62 + peak * 0.56, 0, 0.98);
        var xx = plot.x + uu * plot.w, yy = bottom - yN * plot.h;
        if (Math.abs(uu - cutNorm) < 0.01) { pkX = xx; pkY = yy; }
        pts.push([xx, yy]);
      }
      laser(ctx, pts, CIANO, true, bottom, plot.y, bottom);
      ctx.strokeStyle = alfa(CIANO, 0.35); ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(pkX, plot.y); ctx.lineTo(pkX, bottom); ctx.stroke();
      nodo3d(ctx, pkX, pkY, CIANO);
      if (u > 0.05 && u < 0.95) { dX = pkX; dY = pkY + 26; premuto = true; }
    } else {
      var isF = (v.tipo === "fenv");
      titolo = isF ? "3D ANALYZER: FILTER ADSR CONTOUR" : "3D ANALYZER: AMP ADSR CONTOUR";
      var atk = isF ? 15 : 2, dec = isF ? 380 : 350, sus = isF ? 35 : 80, rel = isF ? 240 : 320, zona = 0;
      var kk = liscio((u - 0.1) / 0.8), on = Math.sin(kk * Math.PI);
      if (isF) { dec = 380 + 1500 * on; sus = 35 + 40 * on; zona = 2; }   // al centro: DECAY e SUSTAIN
      else { rel = 320 + 2200 * on; zona = 3; }                             // a destra: RELEASE
      telem = "ATK " + fmtMs(atk) + "  |  DEC " + fmtMs(dec) + "  |  SUS " + Math.round(sus) + "%  |  REL " + fmtMs(rel);
      var aW = clamp(Math.pow(atk / 3000, 0.45) * 0.28, 0.001, 0.28);
      var dW = clamp(Math.sqrt(dec / 4000) * 0.28, 0.04, 0.28);
      var sY = clamp(sus / 100, 0, 1);
      var rW = clamp(Math.sqrt(rel / 4000) * 0.28, 0.04, 0.28);
      var sW = 1 - aW - dW - rW;
      var x0 = plot.x, y0 = bottom, x1 = x0 + aW * plot.w, y1 = plot.y + 6;
      var x2 = x1 + dW * plot.w, y2 = bottom - sY * (plot.h - 8), x3 = x2 + sW * plot.w, y3 = y2, x4 = plot.x + plot.w, y4 = bottom;
      // la curva dell'app: retta, curva quadratica, retta, curva quadratica
      pts.push([x0, y0], [x1, y1]);
      var cxq = (x1 + x2) / 2, n2;
      for (n2 = 1; n2 <= 24; n2++) { var q = n2 / 24; pts.push([(1 - q) * (1 - q) * x1 + 2 * (1 - q) * q * cxq + q * q * x2, (1 - q) * (1 - q) * y1 + 2 * (1 - q) * q * y2 + q * q * y2]); }
      pts.push([x3, y3]);
      var cxr = (x3 + x4) / 2;
      for (n2 = 1; n2 <= 24; n2++) { var r2 = n2 / 24; pts.push([(1 - r2) * (1 - r2) * x3 + 2 * (1 - r2) * r2 * cxr + r2 * r2 * x4, (1 - r2) * (1 - r2) * y3 + 2 * (1 - r2) * r2 * y4 + r2 * r2 * y4]); }
      laser(ctx, pts, col, true, bottom, plot.y, bottom);
      nodo3d(ctx, x1, y1, col); nodo3d(ctx, x2, y2, col); nodo3d(ctx, x3, y3, col);
      if (u > 0.06 && u < 0.94) { premuto = true; if (zona === 2) { dX = x2; dY = y2 + 24; } else { dX = x3 + (x4 - x3) * 0.45; dY = y3 + 30; } }
    }
    // la barra in alto nello schermo
    ctx.fillStyle = "rgba(0,0,0,0.45)"; rr(ctx, scr.x + 3, scr.y + 2, scr.w - 6, 19, 3); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.font = "700 " + (W < 480 ? 10 : 11) + "px " + FONT;
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(telem, scr.x + 9, scr.y + 12);
    if (dX >= 0) dito(ctx, clamp(dX, scr.x + 18, scr.x + scr.w - 18), clamp(dY, scr.y + 22, scr.y + scr.h - 18), premuto);
    ctx.restore();
    // il titolo del pannello, con il colore della vista
    ctx.fillStyle = (v.tipo === "aenv") ? MAGENTA : CIANO;
    ctx.font = "700 " + (W < 480 ? 11.5 : 13) + "px " + FONT; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(titolo, 14, 18);
  }

  // ------------------------------------------------------------------ 4. la pagina XY PAD
  function xyAltezza(W) { return Math.round(clamp(W * 0.66, 260, 430)); }
  function disegnaXY(d, t, primo) {
    var ctx = d.ctx, W = d.W, H = d.H;
    ctx.clearRect(0, 0, W, H);
    rr(ctx, 0.5, 0.5, W - 1, H - 1, 12); ctx.fillStyle = "#060914"; ctx.fill();
    ctx.strokeStyle = "rgba(56, 120, 200, 0.22)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "800 " + (W < 480 ? 12.5 : 14) + "px " + FONT;
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText("2D XY-PAD PERFORMANCE", 16, 22);
    var pad = { x: 16, y: 42, w: W - 32, h: H - 42 - 34 };
    rr(ctx, pad.x, pad.y, pad.w, pad.h, 10); ctx.fillStyle = "#0b1120"; ctx.fill();
    ctx.save(); rr(ctx, pad.x, pad.y, pad.w, pad.h, 10); ctx.clip();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.10)"; ctx.lineWidth = 1;
    for (var i = 1; i < 8; i++) {
      var xg = Math.round(pad.x + pad.w * i / 8) + 0.5, yg = Math.round(pad.y + pad.h * i / 8) + 0.5;
      ctx.beginPath(); ctx.moveTo(xg, pad.y); ctx.lineTo(xg, pad.y + pad.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad.x, yg); ctx.lineTo(pad.x + pad.w, yg); ctx.stroke();
    }
    // il dito disegna un percorso morbido
    var nx = 0.5 + 0.38 * Math.sin(TAU * 0.105 * t) + 0.06 * Math.sin(TAU * 0.31 * t + 1.2);
    var ny = 0.5 + 0.34 * Math.sin(TAU * 0.163 * t + 0.6) + 0.05 * Math.cos(TAU * 0.27 * t);
    nx = clamp(nx, 0.03, 0.97); ny = clamp(ny, 0.03, 0.97);
    var px = pad.x + nx * pad.w, py = pad.y + (1 - ny) * pad.h;
    if (!d.s.scia || primo) {
      d.s.scia = [];
      if (primo) for (var s = 40; s >= 1; s--) {
        var ts = t - s * 0.04;
        var ax = clamp(0.5 + 0.38 * Math.sin(TAU * 0.105 * ts) + 0.06 * Math.sin(TAU * 0.31 * ts + 1.2), 0.03, 0.97);
        var ay = clamp(0.5 + 0.34 * Math.sin(TAU * 0.163 * ts + 0.6) + 0.05 * Math.cos(TAU * 0.27 * ts), 0.03, 0.97);
        d.s.scia.push([pad.x + ax * pad.w, pad.y + (1 - ay) * pad.h]);
      }
    }
    var sc = d.s.scia;
    if (sc.length && Math.hypot(sc[sc.length - 1][0] - px, sc[sc.length - 1][1] - py) > pad.w * 0.3) sc.length = 0;
    sc.push([px, py]); if (sc.length > 42) sc.shift();
    for (var k = 1; k < sc.length; k++) {
      var a = k / sc.length;
      ctx.strokeStyle = "rgba(0, 229, 255, " + (a * 0.35).toFixed(3) + ")"; ctx.lineWidth = 1 + a * 2;
      ctx.beginPath(); ctx.moveTo(sc[k - 1][0], sc[k - 1][1]); ctx.lineTo(sc[k][0], sc[k][1]); ctx.stroke();
    }
    // mirino e punto, come nell'app
    ctx.strokeStyle = "rgba(224, 64, 251, 0.65)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pad.x, py); ctx.lineTo(pad.x + pad.w, py); ctx.stroke();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.65)";
    ctx.beginPath(); ctx.moveTo(px, pad.y); ctx.lineTo(px, pad.y + pad.h); ctx.stroke();
    ctx.fillStyle = "rgba(224, 64, 251, 0.35)"; ctx.beginPath(); ctx.arc(px, py, 22, 0, TAU); ctx.fill();
    ctx.fillStyle = "#00e5ff"; ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 2; rr(ctx, pad.x, pad.y, pad.w, pad.h, 10); ctx.stroke();
    // le due righe in basso: CUTOFF da 40 Hz a 18 kHz con la scala dell'app, RESONANCE da 0 a 10
    var cut = 40 + (18000 - 40) * Math.pow(nx, 1 / 0.32), res = 10 * ny;
    ctx.font = "700 " + (W < 480 ? 10 : 11.5) + "px " + FONT; ctx.textBaseline = "middle";
    var yb = H - 17;
    ctx.textAlign = "left"; ctx.fillStyle = "#00e5ff";
    ctx.fillText((W < 480 ? "X: CUTOFF (L1) = " : "X AXIS: FILTER CUTOFF (L1) = ") + Math.round(cut), 16, yb);
    ctx.textAlign = "right"; ctx.fillStyle = "#e040fb";
    ctx.fillText((W < 480 ? "Y: RES (L1) = " : "Y AXIS: FILTER RESONANCE (L1) = ") + res.toFixed(2), W - 16, yb);
  }

  // ------------------------------------------------------------------ avvio
  registra("busVivo", busAltezza, disegnaBus, 3.0);
  registra("vivoDrift", tesseraAltezza, disegnaDrift, 1.0);
  registra("vivoGlue", tesseraAltezza, disegnaGlue, 1.37);
  registra("vivoSc", tesseraAltezza, disegnaSc, 1.37);
  registra("analyzerVivo", anAltezza, disegnaAnalyzer, 14.2);   // da fermo: l'inviluppo del filtro mentre il dito lo tira
  registra("xyVivo", xyAltezza, disegnaXY, 4.0);

  // ------------------------------------------------------------------ le cinque tastiere
  var box = document.querySelector("[data-tastiere]");
  if (box) {
    var tasti = box.querySelectorAll("[data-k]"), foto = box.querySelectorAll("[data-foto]"), testi = box.querySelectorAll("[data-testo]");
    var ordine = [], attuale = 0, toccato = false, timer = 0, vista = false;
    for (var a = 0; a < tasti.length; a++) ordine.push(tasti[a].getAttribute("data-k"));
    function mostra(i) {
      attuale = i; var k = ordine[i];
      for (var b = 0; b < tasti.length; b++) {
        var sel = tasti[b].getAttribute("data-k") === k;
        tasti[b].setAttribute("aria-selected", sel ? "true" : "false");
        tasti[b].tabIndex = sel ? 0 : -1;
      }
      for (var c = 0; c < foto.length; c++) foto[c].classList.toggle("acceso", foto[c].getAttribute("data-foto") === k);
      for (var e = 0; e < testi.length; e++) testi[e].hidden = testi[e].getAttribute("data-testo") !== k;
    }
    function prossimo() { if (!toccato && vista) mostra((attuale + 1) % ordine.length); }
    for (var f = 0; f < tasti.length; f++) {
      (function (i) {
        tasti[i].addEventListener("click", function () { toccato = true; clearInterval(timer); mostra(i); });
        tasti[i].addEventListener("keydown", function (ev) {
          if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
          ev.preventDefault(); toccato = true; clearInterval(timer);
          var n = (i + (ev.key === "ArrowRight" ? 1 : ordine.length - 1)) % ordine.length;
          mostra(n); tasti[n].focus();
        });
      })(f);
    }
    mostra(0);
    if (!fermo) {
      timer = setInterval(prossimo, 3600);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { vista = en[0].isIntersecting; }, { threshold: 0.4 }).observe(box);
      } else { vista = true; }
    }
  }
})();
