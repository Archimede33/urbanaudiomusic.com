/* Urban Audio Music - illustrazione dell'equalizzatore in movimento (sezione "Colore, vita, movimento").
   Rifà quello che fa ORBIT MOTION nell'app (percorso SPIRAL, DUAL acceso):
   - la banda 3 gira lungo una spirale che respira: frequenza in orizzontale, guadagno in verticale;
   - con DUAL la banda 5 fa lo stesso giro mezzo giro dopo, cioe' al contrario: una sale mentre l'altra scende.
   Stesse formule dell'app: frequenza = 20 Hz x 1000^x, guadagno = (y - 0.5) x 20 dB (x 18 per la seconda banda),
   campane con Q 1.4, colori delle bande come nell'equalizzatore. Nessun suono: e' solo un disegno. */
(function () {
  "use strict";
  var cv = document.getElementById("eqVivo");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d");
  var fermo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var COL = ["#00e5ff", "#38bdf8", "#a855f7", "#e040fb", "#ff9f1c", "#22c55e"];
  var FMIN = 20, FMAX = 20000, GMAX = 12, FS = 48000;
  // bande ferme: [frequenza Hz, guadagno dB, Q]
  var FISSE = { 0: [75, 2.5, 0.9], 1: [210, -1.5, 1.1], 3: [1600, 1.2, 1.0], 5: [11000, 3.0, 0.8] };
  // ORBIT MOTION: SPIRAL, centro a meta' del riquadro, SPEED in giri al secondo
  var CX = 0.5, CY = 0.5, DX = 0.25, DY = 0.42, SPEED = 0.25, RESPIRO = 0.22;

  var W = 0, H = 0, PAD = { l: 46, r: 14, t: 34, b: 30 };
  var scia3 = [], scia5 = [], MAXSCIA = 70;

  function misura() {
    var r = cv.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(280, Math.round(r.width)); H = Math.max(160, Math.round(r.height));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    PAD.l = W < 520 ? 34 : 46;
    PAD.t = W < 480 ? 50 : 34;   // sul telefono le due righe delle bande vanno una sotto l'altra
  }
  function px(f) { return PAD.l + Math.log(f / FMIN) / Math.log(FMAX / FMIN) * (W - PAD.l - PAD.r); }
  function py(g) { return PAD.t + (1 - (g + GMAX) / (2 * GMAX)) * (H - PAD.t - PAD.b); }
  function fDaX(x) { return FMIN * Math.pow(FMAX / FMIN, (x - PAD.l) / (W - PAD.l - PAD.r)); }

  // risposta in dB di una campana (peaking, formule RBJ) alla frequenza f
  function campana(f, f0, g, q) {
    if (Math.abs(g) < 0.01) return 0;
    var A = Math.pow(10, g / 40), w0 = 2 * Math.PI * f0 / FS, al = Math.sin(w0) / (2 * q), c0 = Math.cos(w0);
    var b0 = 1 + al * A, b1 = -2 * c0, b2 = 1 - al * A, a0 = 1 + al / A, a1 = -2 * c0, a2 = 1 - al / A;
    var w = 2 * Math.PI * f / FS, cw = Math.cos(w), sw = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    var nr = b0 + b1 * cw + b2 * c2, ni = -(b1 * sw + b2 * s2);
    var dr = a0 + a1 * cw + a2 * c2, di = -(a1 * sw + a2 * s2);
    return 10 * Math.log10((nr * nr + ni * ni) / (dr * dr + di * di));
  }

  // il percorso SPIRAL dell'app: un cerchio che si allarga e si stringe
  function spirale(fase, respiro) {
    var a = fase * 2 * Math.PI;
    var b = 0.16 + 0.84 * (0.5 - 0.5 * Math.cos(respiro * 2 * Math.PI));
    return { x: CX + Math.cos(a) * DX * b, y: CY + Math.sin(a) * DY * b };
  }

  function bande(t) {
    var fase = (t * SPEED) % 1, resp = (t * SPEED * RESPIRO) % 1;
    var p3 = spirale(fase, resp), p5 = spirale((fase + 0.5) % 1, resp);
    var out = [];
    for (var i = 0; i < 6; i++) {
      if (i === 2) out.push([20 * Math.pow(1000, p3.x), (p3.y - 0.5) * 20, 1.4]);
      else if (i === 4) out.push([20 * Math.pow(1000, p5.x), (p5.y - 0.5) * 18, 1.4]);
      else out.push(FISSE[i]);
    }
    return out;
  }

  function griglia() {
    ctx.lineWidth = 1;
    var fr = [50, 100, 200, 500, 1000, 2000, 5000, 10000];
    ctx.font = "600 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    for (var i = 0; i < fr.length; i++) {
      var x = Math.round(px(fr[i])) + 0.5;
      ctx.strokeStyle = "rgba(56, 120, 200, 0.16)";
      ctx.beginPath(); ctx.moveTo(x, PAD.t); ctx.lineTo(x, H - PAD.b); ctx.stroke();
      if (W >= 520 || i % 2 === 1 || fr[i] === 100) {
        ctx.fillStyle = "rgba(154, 171, 202, 0.75)";
        ctx.fillText(fr[i] >= 1000 ? (fr[i] / 1000) + "k" : String(fr[i]), x, H - 10);
      }
    }
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    var gg = [10, 5, 0, -5, -10];
    for (var j = 0; j < gg.length; j++) {
      var y = Math.round(py(gg[j])) + 0.5;
      ctx.strokeStyle = gg[j] === 0 ? "rgba(120, 170, 230, 0.34)" : "rgba(56, 120, 200, 0.12)";
      ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(W - PAD.r, y); ctx.stroke();
      ctx.fillStyle = "rgba(154, 171, 202, 0.6)";
      ctx.fillText((gg[j] > 0 ? "+" : "") + gg[j], PAD.l - 8, y);
    }
  }

  function nodo(x, y, col, n, vivo) {
    if (vivo) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, 22);
      g.addColorStop(0, col + "66"); g.addColorStop(1, col + "00");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 22, 0, 2 * Math.PI); ctx.fill();
    }
    ctx.fillStyle = "#070b12"; ctx.beginPath(); ctx.arc(x, y, 8.5, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = vivo ? 2.2 : 1.4;
    ctx.beginPath(); ctx.arc(x, y, 8.5, 0, 2 * Math.PI); ctx.stroke();
    ctx.fillStyle = vivo ? "#ffffff" : col;
    ctx.font = "700 10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(n), x, y + 0.5);
  }

  function scia(lista, col) {
    for (var i = 1; i < lista.length; i++) {
      var a = i / lista.length;
      ctx.strokeStyle = col; ctx.globalAlpha = a * 0.55; ctx.lineWidth = 1 + a * 2;
      ctx.beginPath(); ctx.moveTo(lista[i - 1][0], lista[i - 1][1]); ctx.lineTo(lista[i][0], lista[i][1]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function hz(f) { return f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2) + " kHz" : Math.round(f) + " Hz"; }
  function db(g) { return (g >= 0 ? "+" : "\u2212") + Math.abs(g).toFixed(1) + " dB"; }

  function disegna(t) {
    ctx.clearRect(0, 0, W, H);
    griglia();
    var b = bande(t);

    // la curva: la somma delle sei bande
    var pts = [];
    for (var x = PAD.l; x <= W - PAD.r; x += 2) {
      var f = fDaX(x), g = 0;
      for (var i = 0; i < 6; i++) g += campana(f, b[i][0], b[i][1], b[i][2]);
      pts.push([x, py(Math.max(-GMAX, Math.min(GMAX, g)))]);
    }
    var y0 = py(0);
    var riemp = ctx.createLinearGradient(PAD.l, 0, W - PAD.r, 0);
    riemp.addColorStop(0, "rgba(0, 229, 255, 0.20)"); riemp.addColorStop(0.5, "rgba(143, 123, 255, 0.20)"); riemp.addColorStop(1, "rgba(255, 42, 157, 0.20)");
    ctx.fillStyle = riemp;
    ctx.beginPath(); ctx.moveTo(pts[0][0], y0);
    for (var k = 0; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.lineTo(pts[pts.length - 1][0], y0); ctx.closePath(); ctx.fill();

    var linea = ctx.createLinearGradient(PAD.l, 0, W - PAD.r, 0);
    linea.addColorStop(0, "#00e5ff"); linea.addColorStop(0.55, "#8f7bff"); linea.addColorStop(1, "#ff2a9d");
    ctx.save();
    ctx.shadowColor = "rgba(0, 229, 255, 0.55)"; ctx.shadowBlur = 12;
    ctx.strokeStyle = linea; ctx.lineWidth = 2.6; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var m = 1; m < pts.length; m++) ctx.lineTo(pts[m][0], pts[m][1]);
    ctx.stroke(); ctx.restore();

    // la scia dei due punti che si muovono
    var n3 = [px(b[2][0]), py(b[2][1])], n5 = [px(b[4][0]), py(b[4][1])];
    if (fermo && !scia3.length) {
      for (var s = 0; s < MAXSCIA; s++) {
        var bb = bande(t - (MAXSCIA - s) * 0.03);
        scia3.push([px(bb[2][0]), py(bb[2][1])]); scia5.push([px(bb[4][0]), py(bb[4][1])]);
      }
    }
    scia3.push(n3); scia5.push(n5);
    if (scia3.length > MAXSCIA) { scia3.shift(); scia5.shift(); }
    scia(scia3, COL[2]); scia(scia5, COL[4]);

    for (var q = 0; q < 6; q++) {
      if (q === 2 || q === 4) continue;
      nodo(px(b[q][0]), py(b[q][1]), COL[q], q + 1, false);
    }
    nodo(n5[0], n5[1], COL[4], 5, true);
    nodo(n3[0], n3[1], COL[2], 3, true);

    // la riga in alto, come nell'app
    ctx.font = "600 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillStyle = COL[2];
    var riga3 = "BAND 3  " + hz(b[2][0]) + "  " + db(b[2][1]);
    var riga5 = "BAND 5  " + hz(b[4][0]) + "  " + db(b[4][1]);
    ctx.fillText(riga3, PAD.l, W < 480 ? 14 : 16);
    ctx.fillStyle = COL[4];
    if (W < 480) ctx.fillText(riga5, PAD.l, 32);
    else ctx.fillText(riga5, PAD.l + ctx.measureText(riga3).width + 22, 16);
    if (W >= 620) {
      ctx.textAlign = "right"; ctx.fillStyle = "rgba(154, 171, 202, 0.8)";
      ctx.fillText("ORBIT MOTION \u00B7 SPIRAL \u00B7 DUAL", W - PAD.r, 16);
    }
  }

  var visibile = true, inizio = null, ultimo = 0, id = 0;
  function giro(ora) {
    id = 0;
    if (!visibile) return;
    if (inizio === null) inizio = ora - 1200;   // riparte da dove era il primo disegno: niente salti nella scia
    if (ora - ultimo >= 30) { ultimo = ora; disegna((ora - inizio) / 1000); }
    id = requestAnimationFrame(giro);
  }
  function avvia() { if (!fermo && !id) id = requestAnimationFrame(giro); }

  misura();
  disegna(1.2);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      visibile = e[0].isIntersecting;
      if (visibile) avvia();
    }, { rootMargin: "80px" }).observe(cv);
  } else { avvia(); }
  var attesa = 0;
  window.addEventListener("resize", function () {
    clearTimeout(attesa);
    attesa = setTimeout(function () { misura(); scia3 = []; scia5 = []; disegna(inizio === null ? 1.2 : (performance.now() - inizio) / 1000); }, 120);
  });
})();
