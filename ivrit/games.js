/* Lernspiele „Blöcke" und „Läufer" – eigenständiges Modul ohne Abhängigkeiten.
   startGame(kind, el, items, onAnswer, onDone) -> stop()
   kind: "blocks" | "runner"
   items: [{ q: "<html>", opts: ["<html>", "<html>", "<html>"], c: Index der richtigen Antwort }] */
var startGame = (function () {
  "use strict";

  var CSS = [
    ".gm-root{max-width:520px;margin:0 auto;display:flex;flex-direction:column;gap:8px;color:#3a2a1a;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}",
    ".gm-root *{box-sizing:border-box}",
    ".gm-hud{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:26px}",
    ".gm-hint{margin:0;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#5f6b2d}",
    ".gm-score{margin:0;font-size:14px;font-weight:600;color:#7a6548;white-space:nowrap;font-variant-numeric:tabular-nums}",
    ".gm-score b{font-size:18px;color:#3a2a1a}",
    ".gm-bar{height:6px;border-radius:3px;background:#e2d3b5;overflow:hidden}",
    ".gm-bar i{display:block;height:100%;width:0;background:#5f6b2d;border-radius:3px;transition:width .3s}",
    /* Blöcke */
    ".gm-tetris,.gm-runner{height:62vh;min-height:400px;max-height:640px;display:flex;flex-direction:column;overflow:hidden;border:5px solid #9a4b23;border-radius:24px;box-shadow:0 7px 0 #6f3417,0 18px 28px rgba(60,40,20,.2);touch-action:none}",
    ".gm-tetris{background:#f3e9d6;cursor:pointer}",
    ".gm-field{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);overflow:hidden;background:" +
      "linear-gradient(90deg,transparent calc(33.333% - 1px),rgba(120,80,30,.18) calc(33.333% - 1px),rgba(120,80,30,.18) 33.333%,transparent 33.333%,transparent calc(66.666% - 1px),rgba(120,80,30,.18) calc(66.666% - 1px),rgba(120,80,30,.18) 66.666%,transparent 66.666%)," +
      "linear-gradient(#fffaf0,#f0e0bd)}",
    ".gm-col{display:flex;flex-direction:column-reverse;min-width:0}",
    ".gm-sblock,.gm-face{height:56px;margin:2px 2px 0;border-radius:13px;background:var(--c);color:#3a2a1a;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),inset 0 4px 0 rgba(255,255,255,.5),0 2px 3px rgba(0,0,0,.18);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2px 4px;line-height:1.05;overflow:hidden}",
    ".gm-sblock{font-size:11px}",
    ".gm-sblock b{font-size:15px;line-height:1.1}",
    ".gm-sblock span{font-weight:600;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}",
    ".gm-face{font-weight:800;font-size:22px;transition:transform .3s,opacity .3s}",
    ".gm-face.gm-pop{transform:scale(.2);opacity:0}",
    ".gm-tblock{position:absolute;top:0;left:33.333%;width:33.333%;transition:left .09s;will-change:transform;pointer-events:none}",
    ".gm-bins{display:grid;grid-template-columns:repeat(3,1fr);background:#e9d8b4}",
    ".gm-bin{min-height:76px;display:flex;align-items:center;justify-content:center;padding:10px 4px 8px;color:#3a2a1a;font-weight:700;font-size:13px;line-height:1.15;text-align:center;min-width:0;overflow:hidden;overflow-wrap:anywhere;-webkit-hyphens:auto;hyphens:auto;border-top:6px solid var(--c);background:linear-gradient(rgba(120,80,30,.25),transparent 14px)}",
    ".gm-bin+.gm-bin{border-left:2px solid rgba(120,80,30,.2)}",
    ".gm-bin.gm-right{background:#3f7d3a;color:#fff}",
    ".gm-bin.gm-wrong{background:#b3261e;color:#fff}",
    /* Läufer */
    ".gm-runner{background:linear-gradient(#f6dfae,#e7c88e 55%,#d9b278)}",
    ".gm-prompt{background:linear-gradient(#fffaf0,#f3e9d6);border-bottom:4px solid #9a4b23;padding:8px 12px;display:grid;place-items:center;min-height:66px;position:relative;z-index:2}",
    ".gm-rword{font-weight:800;font-size:28px;line-height:1.15;color:#9a4b23;text-align:center;max-width:100%}",
    ".gm-rword.gm-note{font-size:16px;color:#3a2a1a}",
    ".gm-rword.gm-sol{font-size:20px;color:#b3261e}",
    ".gm-track{position:relative;flex:1;min-height:0;margin:0 10px;background:#c9a56c;transform:perspective(700px) rotateX(16deg);transform-origin:50% 100%;touch-action:none;cursor:pointer;overflow:hidden}",
    ".gm-dash{position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:linear-gradient(rgba(255,250,240,.75) 0,rgba(255,250,240,.75) 24px,transparent 24px);background-size:4px 56px;pointer-events:none}",
    ".gm-gate{position:absolute;left:0;right:0;top:0;height:64px;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:0 3px;will-change:transform;transition:opacity .3s;pointer-events:none}",
    ".gm-gate.gm-gone{opacity:0}",
    ".gm-gpanel{background:var(--c);color:#3a2a1a;border-radius:13px;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),inset 0 4px 0 rgba(255,255,255,.5),0 2px 3px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:13px;line-height:1.1;padding:2px 4px;min-width:0;overflow:hidden;overflow-wrap:anywhere;-webkit-hyphens:auto;hyphens:auto}",
    ".gm-gpanel.gm-right{background:#3f7d3a;color:#fff;outline:3px solid #fffaf0;outline-offset:-3px}",
    ".gm-gpanel.gm-wrong{background:#b3261e;color:#fff}",
    ".gm-player{position:absolute;bottom:8px;left:33.333%;width:33.333%;height:62px;display:grid;place-items:center;transition:left .12s;pointer-events:none}",
    ".gm-player svg{width:46px;height:62px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25));animation:gm-bob .32s infinite alternate}",
    ".gm-player.gm-hit svg{animation:gm-shake .3s 3}",
    "@keyframes gm-bob{to{transform:translateY(-5px)}}",
    "@keyframes gm-shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}",
    ".gm-end{flex:1;display:grid;place-items:center;text-align:center;font-weight:800;font-size:22px;color:#3a2a1a;background:#fffaf0;padding:16px}"
  ].join("\n");

  /* Wanderer in knöchellangem Gewand mit Kopftuch und Stab. */
  var RUNNER_SVG =
    '<svg viewBox="0 0 46 62" aria-hidden="true">' +
    '<ellipse cx="22" cy="58.5" rx="14" ry="3" fill="rgba(0,0,0,.28)"/>' +
    /* Stab */
    '<path d="M38 12v46" stroke="#7a4a22" stroke-width="2.4" stroke-linecap="round"/>' +
    /* Füße mit Sandalen */
    '<ellipse cx="17.5" cy="56.5" rx="3.6" ry="2.2" fill="#d6a273"/><ellipse cx="26.5" cy="56.5" rx="3.6" ry="2.2" fill="#d6a273"/>' +
    '<path d="M14.5 56.5h6M23.5 56.5h6" stroke="#6b3d1c" stroke-width="1.3" stroke-linecap="round"/>' +
    /* Gewand */
    '<path d="M13.5 24Q22 19 30.500 24L34 55H10Z" fill="#efe2c4"/>' +
    '<path d="M13.5 24Q22 19 30.500 24L31.200 30Q22 26.500 12.800 30Z" fill="#e3d2ab"/>' +
    /* Überwurf über die Schulter und Gürtel */
    '<path d="M14 23.700Q17 21.500 20 21L27.500 55H21.500Z" fill="#9a4b23"/>' +
    '<path d="M11.900 38.500Q22 41 32.100 38.500" stroke="#5f6b2d" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    /* Arme */
    '<path d="M30 24.500Q35.500 28 37 33" stroke="#efe2c4" stroke-width="4.600" fill="none" stroke-linecap="round"/>' +
    '<path d="M14 24.500Q10.500 30 11.500 36" stroke="#efe2c4" stroke-width="4.600" fill="none" stroke-linecap="round"/>' +
    '<circle cx="37.600" cy="34.200" r="2.500" fill="#d6a273"/><circle cx="11.600" cy="37.300" r="2.300" fill="#d6a273"/>' +
    /* Kopf, dunkles Haar, Gesicht */
    '<circle cx="22" cy="14" r="7.200" fill="#d6a273"/>' +
    '<path d="M15.300 13Q22 6.500 28.700 13Q22 9.800 15.300 13Z" fill="#2b1c12"/>' +
    '<circle cx="19.400" cy="14.800" r=".9" fill="#2b1c12"/><circle cx="24.600" cy="14.800" r=".9" fill="#2b1c12"/>' +
    '<path d="M20 18.200Q22 19.400 24 18.200" stroke="#8a5a3a" stroke-width=".9" fill="none" stroke-linecap="round"/>' +
    /* Kopftuch mit Stirnband */
    '<path d="M13.200 15Q12.500 4.500 22 4.500Q31.500 4.500 30.800 15L33 26Q29.500 24 28.600 17.500Q28.800 10.500 22 10.200Q15.200 10.500 15.400 17.500Q14.500 24 11 26Z" fill="#fffaf0" stroke="#e2d3b5" stroke-width=".7"/>' +
    '<path d="M13.900 9.600Q22 6.600 30.100 9.600" stroke="#5f6b2d" stroke-width="1.800" fill="none" stroke-linecap="round"/>' +
    "</svg>";

  var BH = 58, GH = 64, PLAYER_ZONE = 62;
  var COLORS = ["#e9b872", "#b9c27a", "#e39b78", "#e6cf7a", "#a9c4b4", "#d9a6a0", "#c9b48f"];
  var BIN_COLORS = ["#9a4b23", "#5f6b2d", "#c8962e"];
  var GATE_COLORS = ["#e9b872", "#b9c27a", "#e39b78"];

  function ensureCss() {
    if (document.getElementById("games-css")) return;
    var s = document.createElement("style");
    s.id = "games-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function startGame(kind, el, items, onAnswer, onDone) {
    ensureCss();
    items = items || [];
    var stopped = false, raf = 0, timer = 0, lastT = 0, pdown = null, cleanups = [];
    var R = {
      queue: items.map(function (_, i) { return { i: i, first: true }; }),
      total: items.length, step: 0, right: 0, combo: 0, points: 0, q: null, n: 0
    };
    function $(sel) { return el.querySelector(sel); }
    function $$(sel) { return Array.prototype.slice.call(el.querySelectorAll(sel)); }
    function on(target, type, fn, opt) {
      target.addEventListener(type, fn, opt);
      cleanups.push(function () { target.removeEventListener(type, fn, opt); });
    }
    function stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf); clearTimeout(timer);
      cleanups.forEach(function (f) { f(); }); cleanups = [];
    }
    function later(fn, ms) { clearTimeout(timer); timer = setTimeout(function () { if (!stopped) fn(); }, ms); }
    function answered(entry, ok) {
      if (!entry.first) return;
      entry.first = false;
      if (ok) R.right++;
      if (onAnswer) onAnswer(entry.i, ok);
    }
    function finish() {
      stop();
      if (onDone) onDone({ right: R.right, total: R.total });
    }
    /* Antworten bei jedem Auftritt neu mischen; ci = Spalte der richtigen Antwort. */
    function makeQ(entry) {
      var it = items[entry.i], order = shuffle([0, 1, 2].slice(0, it.opts.length));
      return { entry: entry, item: it, opts: order.map(function (k) { return it.opts[k]; }), ci: order.indexOf(it.c), touched: false };
    }
    function hud() {
      var p = $(".gm-pts"), c = $(".gm-combo"), b = $(".gm-bar i");
      if (p) p.textContent = R.points;
      if (c) c.textContent = R.combo > 1 ? "· Serie ×" + Math.min(R.combo, 5) : "";
      if (b) b.style.width = (R.total ? Math.round(R.step / R.total * 100) : 0) + "%";
    }
    function keyOk(e) {
      if (stopped || !el.isConnected || e.metaKey || e.ctrlKey || e.altKey) return false;
      var t = e.target && e.target.tagName;
      return t !== "INPUT" && t !== "TEXTAREA" && t !== "SELECT";
    }
    var hudHtml = '<div class="gm-hud"><p class="gm-hint"></p><p class="gm-score"><b class="gm-pts">0</b> Punkte <span class="gm-combo"></span></p></div><div class="gm-bar"><i></i></div>';

    /* ---------- Blöcke: Der Stein muss ins richtige Loch; falsche Steine stapeln sich in ihrer Spalte. ---------- */
    function blocks() {
      R.stacks = [[], [], []]; R.fallSec = 8;
      el.innerHTML = '<div class="gm-root">' + hudHtml +
        '<div class="gm-tetris"><div class="gm-field"><div class="gm-col"></div><div class="gm-col"></div><div class="gm-col"></div>' +
        '<div class="gm-tblock"><div class="gm-face"></div></div></div><div class="gm-bins" lang="de"></div></div></div>';
      var field = $(".gm-field"), block = $(".gm-tblock"), face = $(".gm-face"), box = $(".gm-tetris");
      $(".gm-hint").textContent = "Ab ins richtige Loch";

      function floorY(col) { return field.clientHeight - BH * (R.stacks[col].length + 1); }
      function place() { block.style.left = (R.q.col * 100 / 3) + "%"; block.style.transform = "translateY(" + R.q.y + "px)"; }
      function draw() {
        var q = R.q; if (!q) return;
        var done = q.state === "ok" || q.state === "no";
        $$(".gm-col").forEach(function (col, i) {
          col.innerHTML = R.stacks[i].map(function (b) {
            return '<div class="gm-sblock" style="--c:' + b.color + '"><b>' + b.item.q + "</b><span>" + b.item.opts[b.item.c] + "</span></div>";
          }).join("");
        });
        $(".gm-bins").innerHTML = q.opts.map(function (o, i) {
          var cls = done && i === q.ci ? " gm-right" : (q.state === "no" && i === q.col ? " gm-wrong" : "");
          return '<div class="gm-bin' + cls + '" style="--c:' + BIN_COLORS[i] + '">' + o + "</div>";
        }).join("");
        face.innerHTML = q.item.q;
        face.className = "gm-face" + (q.state === "ok" ? " gm-pop" : "");
        block.style.setProperty("--c", q.color);
        block.hidden = q.state === "no";
        place(); hud();
      }
      function spawn() {
        cancelAnimationFrame(raf);
        var entry = R.queue[0];
        if (!entry) return finish();
        R.q = makeQ(entry);
        R.q.col = 1; R.q.y = 0; R.q.state = "fall"; R.q.color = COLORS[R.n++ % COLORS.length];
        draw();
        lastT = performance.now(); raf = requestAnimationFrame(tick);
      }
      function tick(now) {
        var q = R.q;
        if (stopped || !q || (q.state !== "fall" && q.state !== "drop")) return;
        var dt = Math.min(50, now - lastT); lastT = now;   // kurze Schritte: ein verdeckter Tab pausiert das Spiel
        var H = field.clientHeight;
        if (H > 0) {
          q.y += (q.state === "drop" ? H / 320 : H / (R.fallSec * 1000)) * dt;
          var f = floorY(q.col);
          if (q.y >= f) { q.y = f; place(); land(); return; }
          place();
        }
        raf = requestAnimationFrame(tick);
      }
      /* Stein in eine Spalte schieben; mit drop fällt er dort sofort hinunter. */
      function move(col, drop) {
        var q = R.q; if (stopped || !q || q.state !== "fall" || col < 0 || col > 2) return;
        q.touched = true; q.col = col; q.y = Math.min(q.y, floorY(col));
        if (drop) q.state = "drop";
        place();
      }
      function land() {
        var q = R.q, entry = q.entry;
        var ok = q.touched && q.col === q.ci;   // ein Stein, den man nie berührt hat, zählt nicht als gewusst
        R.queue.shift();
        if (ok) {
          q.state = "ok"; R.step++; R.combo++; R.points += 10 * Math.min(R.combo, 5); R.fallSec = Math.max(4, R.fallSec - .15);
          R.stacks = R.stacks.map(function (st) { return st.filter(function (b) { return b.i !== entry.i; }); });
        } else {
          q.state = "no"; R.combo = 0;
          R.stacks = R.stacks.map(function (st) { return st.filter(function (b) { return b.i !== entry.i; }); });
          R.stacks[q.col].push({ i: entry.i, item: q.item, color: q.color });
          while (R.stacks[q.col].length > 1 && floorY(q.col) < BH) R.stacks[q.col].shift();   // Spalte voll: der unterste Stein zerbröselt
        }
        answered(entry, ok);
        if (!ok) R.queue.push(entry);   // das Wort kommt am Ende noch einmal
        draw();
        later(spawn, ok ? 500 : 1500);
      }
      on(box, "pointerdown", function (e) { pdown = { x: e.clientX, y: e.clientY }; });
      on(box, "pointerup", function (e) {
        if (!pdown || !R.q) return;
        var dx = e.clientX - pdown.x, dy = e.clientY - pdown.y; pdown = null;
        if (dy > 24 && Math.abs(dy) > Math.abs(dx)) move(R.q.col, true);          // nach unten wischen
        else if (Math.abs(dx) > 24) move(R.q.col + (dx > 0 ? 1 : -1), false);     // seitlich wischen
        else { var r = box.getBoundingClientRect(); move(Math.max(0, Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3))), true); }   // Spalte antippen
      });
      on(box, "pointercancel", function () { pdown = null; });
      on(document, "keydown", function (e) {
        var q = R.q; if (!keyOk(e) || !q) return;
        if (/^[1-3]$/.test(e.key)) move(+e.key - 1, true);
        else if (e.key === "ArrowLeft") { e.preventDefault(); move(q.col - 1, false); }
        else if (e.key === "ArrowRight") { e.preventDefault(); move(q.col + 1, false); }
        else if (e.key === "ArrowDown" || e.key === " " || e.key === "Enter") { e.preventDefault(); move(q.col, true); }
      });
      spawn();
    }

    /* ---------- Läufer: Drei Bahnen, das Tor mit der richtigen Antwort kommt entgegen. ---------- */
    function runner() {
      R.lane = 1; R.travelSec = 6.5; R.dash = 0;
      el.innerHTML = '<div class="gm-root">' + hudHtml +
        '<div class="gm-runner"><div class="gm-prompt"><div class="gm-rword"></div></div>' +
        '<div class="gm-track"><div class="gm-dash" style="left:33.333%"></div><div class="gm-dash" style="left:66.666%"></div>' +
        '<div class="gm-gate" lang="de"><div class="gm-gpanel"></div><div class="gm-gpanel"></div><div class="gm-gpanel"></div></div>' +
        '<div class="gm-player">' + RUNNER_SVG + "</div></div></div></div>";
      var track = $(".gm-track"), gate = $(".gm-gate"), player = $(".gm-player"), word = $(".gm-rword"), dashes = $$(".gm-dash"), panels = $$(".gm-gpanel");

      function place() {
        if (!R.q) return;
        gate.style.transform = "translateY(" + R.q.y + "px)";
        player.style.left = (R.lane * 100 / 3) + "%";
        dashes.forEach(function (d) { d.style.backgroundPositionY = R.dash + "px"; });
      }
      function draw() {
        var q = R.q; if (!q) return;
        var done = q.state !== "run";
        $(".gm-hint").textContent = q.boost ? "Turbo! Doppelte Punkte" : "Bahn wählen · hoch/runter wischen = Turbo";
        if (q.note) { word.textContent = q.note; word.className = "gm-rword gm-note"; }
        else if (q.state === "no") { word.innerHTML = q.item.q + " = " + q.opts[q.ci]; word.className = "gm-rword gm-sol"; }
        else { word.innerHTML = q.item.q; word.className = "gm-rword"; }
        gate.className = "gm-gate" + (q.state === "ok" ? " gm-gone" : "");
        panels.forEach(function (p, i) {
          p.innerHTML = q.opts[i] == null ? "" : q.opts[i];
          p.style.setProperty("--c", GATE_COLORS[i]);
          p.className = "gm-gpanel" + (done && i === q.ci ? " gm-right" : "") + (q.state === "no" && i === q.hitLane && i !== q.ci ? " gm-wrong" : "");
        });
        player.className = "gm-player" + (q.state === "no" ? " gm-hit" : "");
        place(); hud();
      }
      function spawnGate() {
        cancelAnimationFrame(raf);
        var entry = R.queue[0];
        if (!entry) return finish();
        R.q = makeQ(entry);
        R.q.y = -GH; R.q.state = "run"; R.q.boost = false; R.q.note = ""; R.q.hitLane = -1;
        draw();
        lastT = performance.now(); raf = requestAnimationFrame(runTick);
      }
      function runTick(now) {
        var q = R.q;
        if (stopped || !q || q.state !== "run") return;
        var dt = Math.min(50, now - lastT); lastT = now;   // kurze Schritte: ein verdeckter Tab pausiert das Spiel
        var H = track.clientHeight;
        if (H > 0) {
          var d = H / (q.boost ? 450 : R.travelSec * 1000) * dt;
          q.y += d; R.dash = (R.dash + d) % 56;
          if (q.y + GH >= H - PLAYER_ZONE) { place(); reachGate(); return; }
          place();
        }
        raf = requestAnimationFrame(runTick);
      }
      function setLane(l) {
        var q = R.q; if (stopped || !q) return;
        R.lane = Math.max(0, Math.min(2, l));
        if (q.state === "run") q.touched = true;
        place();
      }
      /* Turbo: wer sich sicher ist, lässt das Tor sofort heranrasen und bekommt doppelte Punkte. */
      function boost() {
        var q = R.q; if (stopped || !q || q.state !== "run" || q.boost) return;
        q.boost = true; q.touched = true; draw();
      }
      function reachGate() {
        var q = R.q, entry = q.entry, inRight = R.lane === q.ci, wait = 450;
        q.hitLane = R.lane; R.queue.shift();
        if (inRight && !q.touched) {
          // Zufällig richtig gestanden, ohne etwas zu tun: kein Punkt, kein Fehler, das Wort kommt wieder.
          q.state = "ok"; q.note = "Zufall zählt nicht. Tippe deine Bahn an."; R.queue.push(entry); wait = 1300;
        } else if (inRight) {
          q.state = "ok"; R.step++; R.combo++; R.points += 10 * Math.min(R.combo, 5) * (q.boost ? 2 : 1); R.travelSec = Math.max(3.5, R.travelSec - .12);
          answered(entry, true);
        } else {
          q.state = "no"; R.combo = 0; wait = 1600;
          answered(entry, false);
          R.queue.push(entry);   // das Wort kommt am Ende noch einmal
        }
        draw();
        later(spawnGate, wait);
      }
      on(track, "pointerdown", function (e) { pdown = { x: e.clientX, y: e.clientY }; });
      on(document, "pointerup", function (e) {
        if (pdown === null || stopped) return;
        var dx = e.clientX - pdown.x, dy = e.clientY - pdown.y; pdown = null;
        if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) boost();   // hoch oder runter wischen
        else if (Math.abs(dx) > 24) setLane(R.lane + (dx > 0 ? 1 : -1));   // wischen
        else { var r = track.getBoundingClientRect(); setLane(Math.floor((e.clientX - r.left) / r.width * 3)); }   // Bahn antippen
      });
      on(document, "pointercancel", function () { pdown = null; });
      on(document, "keydown", function (e) {
        if (!keyOk(e) || !R.q) return;
        if (/^[1-3]$/.test(e.key)) setLane(+e.key - 1);
        else if (e.key === "ArrowLeft") { e.preventDefault(); setLane(R.lane - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); setLane(R.lane + 1); }
        else if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); boost(); }
      });
      spawnGate();
    }

    if (kind === "runner") runner(); else blocks();
    return stop;
  }

  return startGame;
})();
