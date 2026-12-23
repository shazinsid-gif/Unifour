/* Unifour — animated page scenes.
   Each <figure data-scene="name"> gets an SVG scene drawn in the same
   camera/HUD style as the home page hero. */
(function () {
  "use strict";
  var figs = document.querySelectorAll("[data-scene]");
  if (!figs.length) return;

  var NS = "http://www.w3.org/2000/svg";
  var TEAL = "#5FD0DF", TEAL2 = "#2BA9BC", TEAL3 = "#1F7F8F", COPPER = "#BB6846",
      PALE = "#CFE6EB", DIM = "rgba(207,230,235,.22)", FAINT = "rgba(207,230,235,.1)";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, cls, anchor) {
    var t = el("text", { x: x, y: y, "class": cls || "vf-hud" }, parent);
    if (anchor) t.setAttribute("text-anchor", anchor);
    t.textContent = s;
    return t;
  }
  function setPts(poly, pts) {
    poly.setAttribute("points", pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
  }
  function line(l, x1, y1, x2, y2) {
    l.setAttribute("x1", x1.toFixed(1)); l.setAttribute("y1", y1.toFixed(1));
    l.setAttribute("x2", x2.toFixed(1)); l.setAttribute("y2", y2.toFixed(1));
  }
  function pos(e, x, y) { e.setAttribute("cx", x.toFixed(1)); e.setAttribute("cy", y.toFixed(1)); }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { t = clamp(t, 0, 1); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var hash = function (n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

  // shared camera chrome: corner brackets, record light, labels, timecode
  function hud(svg, o) {
    el("path", { d: "M14 34V14h20M446 14h20v20M466 326v20h-20M34 346H14v-20", stroke: PALE, "stroke-width": 1.5, fill: "none", opacity: .75 }, svg);
    el("rect", { x: 26, y: 25, width: 9, height: 9, "class": "vf-rec" }, svg);
    txt(svg, 42, 33, o.title);
    txt(svg, 26, 52, o.label);
    var value = txt(svg, 26 + o.label.length * 6.7 + 8, 52.5, o.value || "", "vf-hud-strong");
    var tc = txt(svg, 454, 33, "00:00:00.00", "vf-hud", "end");
    var right = txt(svg, 454, 52, o.right || "", "vf-hud", "end");
    return { value: value, tc: tc, right: right };
  }

  var SCENES = {};

  /* ---------- human data: five synchronised sensor streams ---------- */
  SCENES.sensors = function (svg) {
    var h = hud(svg, { title: "REC  capture rig 02", label: "streams", value: "5 synced", right: "sync \u00b12 ms" });
    var clip = el("clipPath", { id: "clip-sensors" }, el("defs", {}, svg));
    el("rect", { x: 90, y: 64, width: 364, height: 250 }, clip);
    var g = el("g", { "clip-path": "url(#clip-sensors)" }, svg);
    var rows = [["rgb", 92], ["depth", 140], ["imu", 188], ["audio", 236], ["hand pose", 284]];
    rows.forEach(function (r) {
      txt(svg, 26, r[1] + 4, r[0]);
      el("line", { x1: 90, x2: 454, y1: r[1] + 20, y2: r[1] + 20, stroke: FAINT }, svg);
    });
    var frames = []; for (var i = 0; i < 12; i++) frames.push(el("rect", { y: 78, width: 30, height: 28, rx: 2, fill: TEAL2 }, g));
    var depth = el("polyline", { fill: "none", stroke: PALE, "stroke-width": 1.6 }, g);
    var imu = [TEAL, TEAL2, "rgba(255,255,255,.55)"].map(function (c) { return el("polyline", { fill: "none", stroke: c, "stroke-width": 1.5 }, g); });
    var bars = []; for (var b = 0; b < 62; b++) bars.push(el("rect", { width: 3, fill: TEAL2 }, g));
    var hand = el("polyline", { fill: "none", stroke: TEAL, "stroke-width": 1.6 }, g);
    var dots = []; for (var d = 0; d < 14; d++) dots.push(el("circle", { r: 3, fill: "#0C2438", stroke: TEAL, "stroke-width": 1.4 }, g));
    var ph = el("line", { x1: 330, x2: 330, y1: 70, y2: 306, stroke: COPPER, "stroke-width": 1.5 }, svg);
    el("rect", { x: 326, y: 64, width: 8, height: 8, fill: COPPER }, svg);
    return {
      render: function (t) {
        var s = t * 0.05;
        var off = s % 34, base = Math.floor(s / 34);
        frames.forEach(function (f, i) {
          f.setAttribute("x", (90 + i * 34 - off).toFixed(1));
          f.setAttribute("opacity", (.18 + .6 * hash(i + base)).toFixed(2));
        });
        var pts = [], o8 = s % 8;
        for (var j = 0; j < 48; j++) {
          var x = 90 + j * 8 - o8, w = Math.floor((x + s) / 8);
          var y = 140 + 10 * Math.sin(w * .41) * Math.cos(w * .13);
          pts.push([x, y], [x + 8, y]);
        }
        setPts(depth, pts);
        imu.forEach(function (p, k) {
          var a = [];
          for (var x = 90; x <= 454; x += 6) {
            var wv = x + s;
            a.push([x, 188 + 13 * Math.sin(wv * .035 + k * 2.1) * (.55 + .45 * Math.sin(wv * .006 + k))]);
          }
          setPts(p, a);
        });
        var o6 = s % 6;
        bars.forEach(function (r, k) {
          var x = 90 + k * 6 - o6, wv = Math.floor((x + s) / 6);
          var hgt = 3 + 30 * Math.abs(Math.sin(wv * .5) * Math.sin(wv * .093 + 1));
          r.setAttribute("x", x.toFixed(1)); r.setAttribute("y", (236 - hgt / 2).toFixed(1)); r.setAttribute("height", hgt.toFixed(1));
        });
        var hp = [];
        for (var x2 = 90; x2 <= 454; x2 += 6) hp.push([x2, 284 + 11 * Math.sin((x2 + s) * .022)]);
        setPts(hand, hp);
        var o30 = s % 28;
        dots.forEach(function (c, k) { var x = 90 + k * 28 - o30; pos(c, x, 284 + 11 * Math.sin((x + s) * .022)); });
        h.tc.textContent = tcode(t);
      },
      still: 4200
    };
  };

  /* ---------- annotation: a clip being labelled ---------- */
  SCENES.annotate = function (svg) {
    var h = hud(svg, { title: "clip ego-01-0427", label: "label", value: "", right: "qa pending" });
    var thumbs = [];
    for (var i = 0; i < 8; i++) {
      var gx = 26 + i * 54, tg = el("g", {}, svg);
      var p = i / 7;
      var cupX = p < .55 ? 24 : 24 - (p - .55) / .45 * 14, cupY = p < .3 ? 22 : (p < .55 ? 22 - (p - .3) / .25 * 9 : 13 + (p - .55) / .45 * 9);
      var handX = p < .3 ? 44 - p / .3 * 14 : cupX + 6;
      var r = el("rect", { x: gx, y: 70, width: 48, height: 36, rx: 2, fill: "rgba(207,230,235,.08)", stroke: DIM }, tg);
      el("rect", { x: gx + cupX - 4, y: 70 + cupY - 6, width: 8, height: 10, fill: "#E6ECEF" }, tg);
      el("circle", { cx: gx + handX + 4, cy: 70 + cupY - 1, r: 3, fill: TEAL }, tg);
      thumbs.push(r);
    }
    var X0 = 90, W = 364, CLIP = 5.2;
    var tracks = [["action", 140], ["contact", 180], ["object", 220], ["outcome", 260]];
    tracks.forEach(function (tr) { txt(svg, 26, tr[1] + 4, tr[0]); el("rect", { x: X0, y: tr[1] - 9, width: W, height: 18, fill: FAINT }, svg); });
    var SEG = [["reach", 0, 1.42], ["grasp", 1.42, 2.10], ["lift", 2.10, 3.05], ["place", 3.05, 4.60], ["release", 4.60, 5.20]];
    var sx = function (s) { return X0 + s / CLIP * W; };
    var segEls = SEG.map(function (sg, k) {
      var r = el("rect", { x: sx(sg[1]), y: 131, height: 18, fill: k % 2 ? TEAL3 : TEAL2 }, svg);
      var lt = txt(svg, sx(sg[1]) + 4, 144, sg[0], "vf-hud-strong");
      lt.style.fontSize = "10.5px";
      return { r: r, t: lt, a: sx(sg[1]), b: sx(sg[2]), name: sg[0] };
    });
    var contact = el("rect", { x: sx(1.42), y: 176, height: 8, fill: COPPER }, svg);
    var diamond = el("path", { d: "M0 -6 L6 0 L0 6 L-6 0 Z", fill: COPPER, transform: "translate(" + sx(1.42) + " 180)" }, svg);
    var obj = el("rect", { x: X0, y: 214, height: 12, fill: "rgba(230,236,239,.55)" }, svg);
    var objT = txt(svg, X0 + 6, 224, "cup", "vf-tag-dark");
    var outT = txt(svg, X0 + 6, 264, "success", "vf-hud-strong");
    var ph = el("line", { y1: 124, y2: 270, stroke: "#FFFFFF", "stroke-width": 1.2 }, svg);
    txt(svg, 26, 312, "agreement");
    var agree = txt(svg, 106, 312.5, "0.00", "vf-hud-strong");
    var qaBar = el("rect", { x: 150, y: 304, height: 10, fill: TEAL2 }, svg);
    el("rect", { x: 150, y: 304, width: 304, height: 10, fill: "none", stroke: DIM }, svg);
    var PLAY = 6200, HOLD = 2400, FADE = 500, DUR = PLAY + HOLD + FADE;
    return {
      render: function (t) {
        t = t % DUR;
        var p = clamp(t / PLAY, 0, 1), px = X0 + p * W;
        var cur = "";
        segEls.forEach(function (s) {
          s.r.setAttribute("width", clamp(px - s.a, 0, s.b - s.a).toFixed(1));
          s.t.style.opacity = px >= s.b - 2 ? 1 : 0;
          if (px >= s.a && px < s.b) cur = s.name;
        });
        contact.setAttribute("width", clamp(px - sx(1.42), 0, sx(4.6) - sx(1.42)).toFixed(1));
        diamond.style.opacity = px >= sx(1.42) ? 1 : 0;
        obj.setAttribute("width", (px - X0).toFixed(1));
        objT.style.opacity = px > X0 + 40 ? 1 : 0;
        outT.style.opacity = p >= 1 ? 1 : 0;
        line(ph, px, 124, px, 270);
        ph.style.opacity = p >= 1 ? 0 : 1;
        var fi = Math.min(7, Math.floor(p * 8));
        thumbs.forEach(function (r, k) { r.setAttribute("stroke", k === fi && p < 1 ? "#FFFFFF" : DIM); });
        var q = clamp((t - PLAY) / 1400, 0, 1);
        agree.textContent = (0.94 * ease(q)).toFixed(2);
        qaBar.setAttribute("width", (304 * 0.94 * ease(q)).toFixed(1));
        h.value.textContent = p >= 1 ? "done" : cur;
        h.right.textContent = q >= 1 ? "qa reviewed" : "qa pending";
        svg.style.opacity = t > PLAY + HOLD ? 1 - (t - PLAY - HOLD) / FADE * .6 : 1;
        h.tc.textContent = tcode(Math.min(t, PLAY) / PLAY * 5200);
      },
      still: 7400
    };
  };

  /* ---------- teleoperation: leader arm drives follower arm ---------- */
  SCENES.teleop = function (svg) {
    var h = hud(svg, { title: "REC  teleop cell 01", label: "operator", value: "03", right: "latency 38 ms" });
    el("line", { x1: 240, x2: 240, y1: 78, y2: 300, stroke: DIM, "stroke-dasharray": "4 5" }, svg);
    el("line", { x1: 150, x2: 330, y1: 84, y2: 84, stroke: DIM }, svg);
    txt(svg, 240, 76, "network", "vf-hud", "middle");
    var packets = []; for (var i = 0; i < 4; i++) packets.push(el("rect", { y: 81, width: 6, height: 6, fill: TEAL }, svg));
    function arm(bx, col, label) {
      el("rect", { x: bx - 26, y: 300, width: 52, height: 12, rx: 2, fill: "rgba(207,230,235,.25)" }, svg);
      txt(svg, bx, 330, label, "vf-hud", "middle");
      var trail = el("polyline", { fill: "none", stroke: col, "stroke-width": 1, opacity: .35 }, svg);
      var l1 = el("line", { stroke: col, "stroke-width": 9, "stroke-linecap": "round" }, svg);
      var l2 = el("line", { stroke: col, "stroke-width": 7, "stroke-linecap": "round" }, svg);
      var f1 = el("line", { stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, svg);
      var f2 = el("line", { stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, svg);
      var j0 = el("circle", { r: 6, fill: "#0C2438", stroke: col, "stroke-width": 2 }, svg);
      var j1 = el("circle", { r: 5, fill: "#0C2438", stroke: col, "stroke-width": 2 }, svg);
      return { bx: bx, by: 300, l1: l1, l2: l2, f1: f1, f2: f2, j0: j0, j1: j1, trail: trail, hist: [] };
    }
    var lead = arm(130, "rgba(230,236,239,.85)", "leader (operator)");
    var fol = arm(350, TEAL, "follower (robot)");
    var L1 = 82, L2 = 70, LAT = 220;
    function pose(t) {
      var w = t / 1000;
      return { a1: -Math.PI / 2 + .62 * Math.sin(w * 1.1), a2: .95 + .55 * Math.sin(w * 1.43 + 1), g: Math.sin(w * 1.1) > 0 ? 3 : 8 };
    }
    function draw(A, p) {
      var ex = A.bx + Math.cos(p.a1) * L1, ey = A.by + Math.sin(p.a1) * L1;
      var a = p.a1 + p.a2, tx = ex + Math.cos(a) * L2, ty = ey + Math.sin(a) * L2;
      line(A.l1, A.bx, A.by, ex, ey); line(A.l2, ex, ey, tx, ty);
      var nx = -Math.sin(a), ny = Math.cos(a);
      line(A.f1, tx + nx * p.g, ty + ny * p.g, tx + nx * p.g + Math.cos(a) * 12, ty + ny * p.g + Math.sin(a) * 12);
      line(A.f2, tx - nx * p.g, ty - ny * p.g, tx - nx * p.g + Math.cos(a) * 12, ty - ny * p.g + Math.sin(a) * 12);
      pos(A.j0, A.bx, A.by); pos(A.j1, ex, ey);
      A.hist.push([tx, ty]); if (A.hist.length > 70) A.hist.shift();
      setPts(A.trail, A.hist);
    }
    var lastLat = 0;
    return {
      render: function (t) {
        draw(lead, pose(t));
        draw(fol, pose(Math.max(0, t - LAT)));
        packets.forEach(function (p, k) { p.setAttribute("x", (150 + ((t * .12 + k * 45) % 180)).toFixed(1)); });
        if (t - lastLat > 600 || t < lastLat) { lastLat = t; h.right.textContent = "latency " + (34 + Math.round(hash(Math.floor(t / 600)) * 8)) + " ms"; }
        h.tc.textContent = tcode(t);
      },
      still: 2600
    };
  };

  /* ---------- robotics: perception + pick and place ---------- */
  SCENES.robot = function (svg) {
    var h = hud(svg, { title: "REC  cell cam 02", label: "action", value: "reach", right: "plan ok" });
    el("path", { d: "M40 236 L440 226", stroke: DIM, fill: "none" }, svg);
    var BX = 240, BY = 318, L1 = 125, L2 = 105;
    var items = [
      { n: "box 0.95", x: 140, y: 205, w: 28, h: 20 },
      { n: "can 0.91", x: 228, y: 168, w: 16, h: 22 },
      { n: "part 0.88", x: 330, y: 200, w: 26, h: 12 }
    ];
    var BIN = { x: 392, y: 282 };
    el("path", { d: "M366 270 V296 H418 V270", fill: "none", stroke: PALE, "stroke-width": 1.5 }, svg);
    txt(svg, 392, 312, "bin", "vf-hud", "middle");
    var binCount = txt(svg, 392, 262, "0/3", "vf-hud", "middle");
    items.forEach(function (it) {
      it.box = el("rect", { x: it.x - it.w / 2 - 7, y: it.y - it.h / 2 - 7, width: it.w + 14, height: it.h + 14, "class": "vf-box" }, svg);
      it.tag = el("g", { "class": "vf-tag" }, svg);
      el("rect", { x: it.x - it.w / 2 - 7, y: it.y - it.h / 2 - 22, width: it.n.length * 6.4 + 10, height: 15 }, it.tag);
      txt(it.tag, it.x - it.w / 2 - 2, it.y - it.h / 2 - 11, it.n, "");
      it.body = el("rect", { width: it.w, height: it.h, rx: 2, fill: "#E6ECEF" }, svg);
    });
    var path = el("line", { stroke: "#FFFFFF", "stroke-width": 1, "stroke-dasharray": "3 4", opacity: .7 }, svg);
    el("rect", { x: BX - 30, y: BY - 6, width: 60, height: 16, rx: 2, fill: "rgba(207,230,235,.25)" }, svg);
    var l1 = el("line", { stroke: TEAL, "stroke-width": 10, "stroke-linecap": "round" }, svg);
    var l2 = el("line", { stroke: TEAL, "stroke-width": 8, "stroke-linecap": "round" }, svg);
    var f1 = el("line", { stroke: TEAL, "stroke-width": 3, "stroke-linecap": "round" }, svg);
    var f2 = el("line", { stroke: TEAL, "stroke-width": 3, "stroke-linecap": "round" }, svg);
    var j0 = el("circle", { r: 7, fill: "#0C2438", stroke: TEAL, "stroke-width": 2 }, svg);
    var j1 = el("circle", { r: 6, fill: "#0C2438", stroke: TEAL, "stroke-width": 2 }, svg);
    var HOME = { x: 300, y: 215 };
    var MOVE = 1300, GRIP = 350, PER = 2 * MOVE + 2 * GRIP, RESET = 900, DUR = PER * 3 + RESET;
    function ik(x, y) {
      var dx = x - BX, dy = y - BY, d = clamp(Math.hypot(dx, dy), 40, L1 + L2 - 2);
      var c2 = clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1), a2 = Math.acos(c2);
      var a1 = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(a2), L1 + L2 * Math.cos(a2));
      return [a1, a2];
    }
    var lerpP = function (a, b, k) { return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; };
    return {
      render: function (t) {
        t = t % DUR;
        var idx = Math.floor(t / PER), local = t - idx * PER, ee, held = -1, grip = 9, label = "reach", target = null;
        if (idx >= 3) {
          ee = lerpP(BIN, HOME, ease((t - 3 * PER) / RESET)); label = "reset";
        } else {
          var it = items[idx], at = { x: it.x, y: it.y - it.h / 2 - 4 };
          var from = idx === 0 ? HOME : BIN;
          if (local < MOVE) { ee = lerpP(from, at, ease(local / MOVE)); target = at; label = "reach"; }
          else if (local < MOVE + GRIP) { ee = at; grip = 9 - 5 * ((local - MOVE) / GRIP); label = "grasp"; held = (local - MOVE) / GRIP > .6 ? idx : -1; }
          else if (local < 2 * MOVE + GRIP) { ee = lerpP(at, BIN, ease((local - MOVE - GRIP) / MOVE)); target = BIN; grip = 4; held = idx; label = "move"; }
          else { ee = BIN; grip = 4 + 5 * ((local - 2 * MOVE - GRIP) / GRIP); label = "release"; }
        }
        var a = ik(ee.x, ee.y), ex = BX + Math.cos(a[0]) * L1, ey = BY + Math.sin(a[0]) * L1;
        var ang = a[0] + a[1], tx = ex + Math.cos(ang) * L2, ty = ey + Math.sin(ang) * L2;
        line(l1, BX, BY, ex, ey); line(l2, ex, ey, tx, ty);
        var nx = -Math.sin(ang), ny = Math.cos(ang);
        line(f1, tx + nx * grip, ty + ny * grip, tx + nx * grip + Math.cos(ang) * 13, ty + ny * grip + Math.sin(ang) * 13);
        line(f2, tx - nx * grip, ty - ny * grip, tx - nx * grip + Math.cos(ang) * 13, ty - ny * grip + Math.sin(ang) * 13);
        pos(j0, BX, BY); pos(j1, ex, ey);
        var done = idx >= 3 ? 3 : idx + (local >= 2 * MOVE + GRIP ? 1 : 0);
        items.forEach(function (it, k) {
          var picked = k < idx || (k === idx && local >= 2 * MOVE + GRIP) || idx >= 3;
          var bx = it.x, by = it.y;
          if (held === k) { bx = tx + Math.cos(ang) * (8 + it.h / 2); by = ty + Math.sin(ang) * (8 + it.h / 2); }
          var vis = picked ? 0 : 1;
          if (idx >= 3) vis = ease((t - 3 * PER) / RESET);
          it.body.setAttribute("x", (bx - it.w / 2).toFixed(1)); it.body.setAttribute("y", (by - it.h / 2).toFixed(1));
          it.body.style.opacity = held === k ? 1 : vis;
          var showBox = held !== k && !picked;
          it.box.style.opacity = showBox ? 1 : 0; it.tag.style.opacity = showBox ? 1 : 0;
        });
        if (target) { line(path, tx, ty, target.x, target.y); path.style.opacity = .7; } else path.style.opacity = 0;
        binCount.textContent = (idx >= 3 ? 3 : done) + "/3";
        h.value.textContent = label;
        h.tc.textContent = tcode(t);
      },
      still: 1600
    };
  };

  /* ---------- software: a data pipeline run ---------- */
  SCENES.pipeline = function (svg) {
    var h = hud(svg, { title: "pipeline run 118", label: "status", value: "running", right: "workers 8" });
    var names = ["ingest", "clean", "label", "train", "evaluate"], nodes = [], counts = [];
    var BASE = [184220, 181904, 176310, 176310, 12400];
    names.forEach(function (n, i) {
      var x = 26 + i * 88;
      nodes.push(el("rect", { x: x, y: 96, width: 76, height: 40, rx: 3, fill: "rgba(207,230,235,.08)", stroke: DIM, "stroke-width": 1.2 }, svg));
      txt(svg, x + 38, 120, n, "vf-hud-strong", "middle").style.fontSize = "11.5px";
      counts.push(txt(svg, x + 38, 154, "", "vf-hud", "middle"));
      if (i < 4) el("line", { x1: x + 76, x2: x + 88, y1: 116, y2: 116, stroke: DIM }, svg);
    });
    txt(svg, 240, 172, "records processed per stage", "vf-hud", "middle");
    var packets = [];
    for (var i = 0; i < 4; i++) for (var k = 0; k < 2; k++) packets.push({ i: i, k: k, e: el("rect", { width: 6, height: 6, y: 113, fill: TEAL }, svg) });
    txt(svg, 26, 236, "eval");
    txt(svg, 26, 250, "score");
    [190, 230, 270, 300].forEach(function (y) { el("line", { x1: 90, x2: 454, y1: y, y2: y, stroke: FAINT }, svg); });
    var curve = el("polyline", { fill: "none", stroke: TEAL, "stroke-width": 2 }, svg);
    var head = el("circle", { r: 4, fill: COPPER }, svg);
    var val = txt(svg, 454, 184, "", "vf-hud-strong", "end");
    var DUR = 9000, DRAW = 7000;
    return {
      render: function (t) {
        var tt = t % DUR, p = clamp(tt / DRAW, 0, 1);
        packets.forEach(function (pk) {
          var f = ((t / 1100) + pk.k * .5 + pk.i * .23) % 1, x0 = 26 + pk.i * 88 + 76;
          pk.e.setAttribute("x", (x0 - 3 + f * 12).toFixed(1));
          pk.e.style.opacity = f < .1 || f > .9 ? 0 : 1;
        });
        nodes.forEach(function (n, i) {
          var pulse = (t / 1100 + i * .23) % 1;
          n.setAttribute("stroke", pulse < .18 ? TEAL : DIM);
        });
        counts.forEach(function (c, i) { c.textContent = (BASE[i] + Math.floor(t / (40 + i * 25))).toLocaleString("en-IN"); });
        var pts = [];
        for (var q = 0; q <= p + 1e-6; q += .02) {
          var s = .52 + .4 * (1 - Math.exp(-3.2 * q)) + .015 * Math.sin(q * 40);
          pts.push([90 + q * 364, 300 - (s - .45) / .5 * 110]);
        }
        setPts(curve, pts);
        var last = pts[pts.length - 1]; pos(head, last[0], last[1]);
        var sc = .52 + .4 * (1 - Math.exp(-3.2 * p)) + .015 * Math.sin(p * 40);
        val.textContent = "score " + sc.toFixed(2);
        h.value.textContent = p >= 1 ? "complete" : "running";
        h.tc.textContent = tcode(t);
      },
      still: 7200
    };
  };

  /* ---------- interiors: a floor plan drawn and furnished ---------- */
  SCENES.plan = function (svg) {
    var h = hud(svg, { title: "plan v3  living + bedroom", label: "step", value: "walls", right: "area 38.9 m\u00b2" });
    var walls = [
      el("path", { d: "M220 300 H110 V80 H400 V300 H260", fill: "none", stroke: "#FFFFFF", "stroke-width": 5, "stroke-linejoin": "miter" }, svg),
      el("path", { d: "M280 80 V170 M280 210 V300", fill: "none", stroke: "#FFFFFF", "stroke-width": 3.5 }, svg)
    ];
    var lens = walls.map(function (w) { var L = w.getTotalLength ? w.getTotalLength() : 900; w.setAttribute("stroke-dasharray", L); return L; });
    var door = el("path", { d: "M220 300 A40 40 0 0 1 260 300", fill: "none", stroke: PALE, "stroke-dasharray": "3 3" }, svg);
    var dims = el("g", {}, svg);
    el("path", { d: "M110 64 H400 M110 59 V69 M400 59 V69", stroke: PALE, fill: "none" }, dims);
    var w1 = txt(dims, 255, 60, "7.2 m", "vf-hud", "middle");
    el("path", { d: "M94 80 V300 M89 80 H99 M89 300 H99", stroke: PALE, fill: "none" }, dims);
    var w2 = txt(dims, 0, 0, "5.4 m", "vf-hud", "middle"); w2.setAttribute("transform", "translate(86 190) rotate(-90)");
    var FURN = [
      ["kitchen", 112, 82, 130, 18], ["sofa", 130, 246, 100, 30], ["table", 150, 190, 56, 30],
      ["bed", 304, 96, 78, 96], ["wardrobe", 292, 270, 104, 24]
    ].map(function (f) {
      var g = el("g", {}, svg);
      el("rect", { x: f[1], y: f[2], width: f[3], height: f[4], rx: 2, fill: "rgba(95,208,223,.16)", stroke: TEAL, "stroke-width": 1.3 }, g);
      txt(g, f[1] + f[3] / 2, f[2] + f[4] / 2 + 4, f[0], "vf-hud", "middle").style.fill = "#E6F6F8";
      return g;
    });
    var WALL = 2600, DIM_T = 600, PER_F = 520, HOLD = 2600, FADE = 600;
    var FT = FURN.length * PER_F, DUR = WALL + DIM_T + FT + HOLD + FADE;
    return {
      render: function (t) {
        t = t % DUR;
        var wp = ease(t / WALL);
        walls.forEach(function (w, i) { w.setAttribute("stroke-dashoffset", (lens[i] * (1 - wp)).toFixed(1)); });
        door.style.opacity = clamp((t - WALL) / 300, 0, 1);
        dims.style.opacity = clamp((t - WALL) / DIM_T, 0, 1);
        var ft = t - WALL - DIM_T;
        FURN.forEach(function (g, i) { g.style.opacity = clamp((ft - i * PER_F) / 320, 0, 1); });
        var step = t < WALL ? "walls" : t < WALL + DIM_T ? "dimensions" : ft < FT ? "furniture" : "review";
        h.value.textContent = step;
        svg.style.opacity = t > DUR - FADE ? 1 - (t - (DUR - FADE)) / FADE * .7 : 1;
        h.tc.textContent = tcode(t);
      },
      still: 7000
    };
  };

  /* ---------- trading: shipments on routes to and from India ---------- */
  SCENES.routes = function (svg) {
    var h = hud(svg, { title: "routes", label: "in transit", value: "10", right: "illustrative" });
    for (var y = 76; y <= 300; y += 14) for (var x = 30; x <= 450; x += 14) el("circle", { cx: x, cy: y, r: .9, fill: "rgba(207,230,235,.16)" }, svg);
    var IN = { x: 300, y: 205, n: "India" };
    var DEST = [
      { x: 236, y: 182, n: "Gulf" }, { x: 196, y: 112, n: "Europe" }, { x: 398, y: 148, n: "East Asia" },
      { x: 214, y: 268, n: "Africa" }, { x: 64, y: 150, n: "Americas" }
    ];
    var routes = DEST.map(function (d) {
      var mx = (IN.x + d.x) / 2, my = (IN.y + d.y) / 2 - (28 + Math.hypot(d.x - IN.x, d.y - IN.y) * .22);
      el("path", { d: "M" + IN.x + " " + IN.y + " Q" + mx + " " + my + " " + d.x + " " + d.y, fill: "none", stroke: "rgba(95,208,223,.35)", "stroke-width": 1.2 }, svg);
      el("circle", { cx: d.x, cy: d.y, r: 4.5, fill: "#0C2438", stroke: TEAL, "stroke-width": 1.6 }, svg);
      txt(svg, d.x, d.y + (d.y > 200 ? 18 : -10), d.n, "vf-hud", "middle");
      return { d: d, mx: mx, my: my, out: el("rect", { width: 7, height: 7, fill: TEAL }, svg), back: el("rect", { width: 7, height: 7, fill: "#FFFFFF" }, svg) };
    });
    el("rect", { x: IN.x - 6, y: IN.y - 6, width: 12, height: 12, fill: COPPER }, svg);
    txt(svg, IN.x + 12, IN.y + 16, "India", "vf-hud-strong");
    el("rect", { x: 26, y: 312, width: 7, height: 7, fill: TEAL }, svg); txt(svg, 40, 319, "export");
    el("rect", { x: 100, y: 312, width: 7, height: 7, fill: "#FFFFFF" }, svg); txt(svg, 114, 319, "import");
    function q(r, s) {
      var a = 1 - s;
      return [a * a * IN.x + 2 * a * s * r.mx + s * s * r.d.x, a * a * IN.y + 2 * a * s * r.my + s * s * r.d.y];
    }
    return {
      render: function (t) {
        routes.forEach(function (r, i) {
          var s1 = ((t / 3600) + i * .21) % 1, s2 = 1 - (((t / 4200) + i * .37) % 1);
          var p1 = q(r, s1), p2 = q(r, s2);
          r.out.setAttribute("x", (p1[0] - 3.5).toFixed(1)); r.out.setAttribute("y", (p1[1] - 3.5).toFixed(1));
          r.back.setAttribute("x", (p2[0] - 3.5).toFixed(1)); r.back.setAttribute("y", (p2[1] - 3.5).toFixed(1));
          r.out.style.opacity = s1 < .04 || s1 > .96 ? 0 : 1;
          r.back.style.opacity = s2 < .04 || s2 > .96 ? 0 : 1;
        });
        h.tc.textContent = tcode(t);
      },
      still: 1800
    };
  };

  /* ---------- about: four partners, one company ---------- */
  SCENES.partners = function (svg) {
    var h = hud(svg, { title: "REC  unifour", label: "partners", value: "4", right: "India" });
    var C = { x: 240, y: 190 };
    var N = [
      { x: 240, y: 92, n: "strategy", dy: -12 }, { x: 378, y: 190, n: "technology", dy: 22 },
      { x: 240, y: 288, n: "operations", dy: 24 }, { x: 102, y: 190, n: "finance", dy: 22 }
    ];
    el("path", { d: "M240 92 L378 190 L240 288 L102 190 Z", fill: "none", stroke: DIM, "stroke-dasharray": "4 5" }, svg);
    N.forEach(function (n) { el("line", { x1: n.x, y1: n.y, x2: C.x, y2: C.y, stroke: DIM }, svg); });
    var ring = el("circle", { cx: C.x, cy: C.y, r: 30, fill: "none", stroke: TEAL, "stroke-width": 1.5 }, svg);
    el("circle", { cx: C.x, cy: C.y, r: 30, fill: "#0C2438", stroke: TEAL, "stroke-width": 2 }, svg);
    var word = txt(svg, C.x, C.y + 5, "unifour", "vf-hud-strong", "middle");
    word.style.fontSize = "13px";
    var nodes = N.map(function (n) {
      var c = el("circle", { cx: n.x, cy: n.y, r: 8, fill: "#0C2438", stroke: TEAL, "stroke-width": 2 }, svg);
      txt(svg, n.x, n.y + n.dy, n.n, "vf-hud", "middle");
      return c;
    });
    var pulses = N.map(function () { return el("circle", { r: 4, fill: COPPER }, svg); });
    var CYCLE = 1300;
    return {
      render: function (t) {
        var active = Math.floor(t / CYCLE) % 4, f = (t % CYCLE) / CYCLE;
        pulses.forEach(function (p, i) {
          var s = ease(((t / CYCLE) - i) % 4 < 1 ? f : 0);
          var on = i === active;
          pos(p, N[i].x + (C.x - N[i].x) * (on ? ease(f) : 0), N[i].y + (C.y - N[i].y) * (on ? ease(f) : 0));
          p.style.opacity = on ? 1 : 0;
          nodes[i].setAttribute("fill", on ? "rgba(95,208,223,.35)" : "#0C2438");
        });
        var rr = f > .75 ? (f - .75) / .25 : 0;
        ring.setAttribute("r", (30 + rr * 26).toFixed(1));
        ring.style.opacity = rr > 0 ? 1 - rr : 0;
        h.tc.textContent = tcode(t);
      },
      still: 900
    };
  };

  function tcode(ms) {
    var s = ms / 1000, m = Math.floor(s / 60);
    return "00:" + String(m % 60).padStart(2, "0") + ":" + (s % 60).toFixed(2).padStart(5, "0");
  }

  figs.forEach(function (fig) {
    var name = fig.getAttribute("data-scene"), make = SCENES[name];
    var svg = fig.querySelector("svg");
    if (!make || !svg) return;
    var sc = make(svg);
    if (reduce) { sc.render(sc.still); return; }
    var running = false, start = null, acc = 0;
    function frame(now) {
      if (!running) return;
      if (start === null) start = now - acc;
      acc = now - start;
      sc.render(acc);
      requestAnimationFrame(frame);
    }
    sc.render(sc.still);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis && !running) { running = true; start = null; requestAnimationFrame(frame); }
        else if (!vis) running = false;
      }).observe(fig);
    } else { running = true; requestAnimationFrame(frame); }
  });
})();
