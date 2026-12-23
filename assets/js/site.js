/* Unifour — site scripts */
(function () {
  "use strict";

  /* ---------- mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.querySelector("span").textContent = open ? "Close" : "Menu";
      document.body.style.overflow = open ? "hidden" : "";
    });
  }

  /* ---------- "What we do" menu ---------- */
  var menuBtn = document.querySelector(".nav-menu > button");
  var panel = document.getElementById("menu-panel");
  if (menuBtn && panel) {
    var setMenu = function (open) {
      menuBtn.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
    };
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenu(panel.hidden);
    });
    document.addEventListener("click", function (e) {
      if (!panel.hidden && !panel.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) { setMenu(false); menuBtn.focus(); }
    });
  }

  /* ---------- contact form: sends straight to our inbox via FormSubmit ---------- */
  var form = document.getElementById("enquiry");
  if (form) {
    var err = form.querySelector(".form-error");
    var btn = form.querySelector('button[type="submit"]');
    var sent = form.querySelector(".form-sent");
    var sentTitle = sent.querySelector("h3"), sentText = sent.querySelector("p");
    var attempt = 0;
    var to = form.getAttribute("action").split("/").pop();
    var showFields = function (on) {
      for (var i = 0; i < form.children.length; i++) {
        var c = form.children[i];
        if (c !== sent && !c.classList.contains("hp")) c.hidden = !on;
      }
      sent.hidden = on;
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements;
      var name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
      var problem = !name ? [f.name, "Add your name so we know who to reply to."]
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? [f.email, "Add an email address we can reply to, like name@company.com."]
        : !msg ? [f.message, "Add a short message about what you need."] : null;
      if (problem) { err.textContent = problem[1]; problem[0].focus(); return; }
      if (f._honey.value) return; // filled in by a bot
      err.textContent = "";
      askConsent();
    });

    /* DPDP consent: nothing is sent until both boxes are ticked and "Agree and send" is pressed */
    var dlg = document.getElementById("dpdp");
    var boxes = dlg.querySelectorAll('input[type="checkbox"]');
    var agreeBtn = dlg.querySelector("[data-consent]");
    var syncAgree = function () { agreeBtn.disabled = !(boxes[0].checked && boxes[1].checked); };
    for (var b = 0; b < boxes.length; b++) { boxes[b].checked = false; boxes[b].addEventListener("change", syncAgree); }
    var askConsent = function () {
      for (var i = 0; i < boxes.length; i++) boxes[i].checked = false;
      syncAgree();
      dlg.showModal();
      dlg.querySelector(".consent-body").scrollTop = 0;
      dlg.querySelector(".consent-head h2").focus();
    };
    dlg.querySelector("[data-cancel]").addEventListener("click", function () { dlg.close(); btn.focus(); });
    dlg.addEventListener("cancel", function () { btn.focus(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) { dlg.close(); btn.focus(); } });
    agreeBtn.addEventListener("click", function () {
      if (agreeBtn.disabled) return;
      dlg.close();
      send(new Date().toISOString());
    });

    var send = function (consentAt) {
      var f = form.elements;
      var name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
      var org = f.org.value.trim(), area = f.area.value;
      var data = new URLSearchParams({
        _subject: "Website enquiry: " + area + " from " + name + (org ? " (" + org + ")" : ""),
        _replyto: email, _template: "table", _captcha: "false",
        Name: name, Email: email, Phone: f.phone.value.trim() || "Not given",
        Organisation: org || "Not given", "About": area, Message: msg, Page: location.href,
        "DPDP consent": "Given at " + consentAt + " (UTC) to privacy notice version " + form.dataset.notice +
          ". Confirmed 18 or older, or parent/guardian."
      });
      // The form service can take a while to answer, so thank the visitor straight away and let the
      // request finish in the background. If it fails, their text is still in the form and we say so.
      sentTitle.textContent = "Thank you, " + name.split(/\s+/)[0];
      sentText.textContent = "Your message is on its way to " + to + ". We will reply to " + email + ", usually within two working days.";
      showFields(false); sent.focus();
      var mine = ++attempt;
      // Form-encoded body keeps this a "simple" request: no extra pre-check round trip to the server.
      // keepalive lets the send finish even if the visitor closes the tab.
      fetch(form.dataset.endpoint, {
        method: "POST", body: data, keepalive: true,
        headers: { "Accept": "application/json" }
      }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok || String(res.d.success) !== "true") throw new Error(res.d.message || "failed");
          if (mine === attempt && !sent.hidden) form.reset();
        })
        .catch(function (e) {
          if (mine !== attempt) return;
          showFields(true);
          var why = e && e.message && e.message !== "failed" && !/fetch|network|load/i.test(e.message) ? e.message : "";
          if (why && window.console) console.warn("Contact form: " + why);
          err.textContent = "";
          err.appendChild(document.createTextNode(
            /activat/i.test(why) ? "Our contact form is being set up and could not send this yet. Please email us at "
            : why ? "The message did not send (" + why + "). Please try again, or email us at "
            : "The message did not send. Check your connection and try again, or email us at "));
          var a = document.createElement("a"); a.href = "mailto:" + to; a.textContent = to;
          err.appendChild(a); err.appendChild(document.createTextNode("."));
          err.scrollIntoView({ block: "center" });
        });
    };
    form.querySelector("[data-reset]").addEventListener("click", function () {
      showFields(true); form.elements.name.focus();
    });
  }

  /* ---------- hero viewfinder: an annotated grasp ---------- */
  var vf = document.getElementById("vf");
  if (!vf) return;
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var handG = vf.querySelector("#vf-hand");
  var cupG = vf.querySelector("#vf-cup");
  var actionText = vf.querySelector("#vf-action");
  var tc = vf.querySelector("#vf-tc");
  var segs = vf.querySelectorAll(".vf-seg");
  var contacts = vf.querySelectorAll(".vf-contact");

  // finger model: offset angle from palm axis, base distance, segment lengths
  var FINGERS = [
    { off: -0.95, base: 24, segs: [20, 17, 14], thumb: true },
    { off: -0.30, base: 54, segs: [25, 16, 12] },
    { off: -0.08, base: 57, segs: [27, 17, 13] },
    { off: 0.14, base: 54, segs: [25, 16, 12] },
    { off: 0.36, base: 47, segs: [19, 13, 11] }
  ];

  function handPoints(wx, wy, a, curl) {
    var fingers = FINGERS.map(function (f) {
      var ang = a + f.off;
      var x = wx + Math.cos(ang) * f.base, y = wy + Math.sin(ang) * f.base;
      var pts = [[x, y]];
      var dir = ang;
      f.segs.forEach(function (len, i) {
        dir += (f.thumb ? 0.55 : -0.62) * curl * (i === 0 ? 0.8 : 1.1);
        var l = len * (1 - curl * 0.12);
        x += Math.cos(dir) * l; y += Math.sin(dir) * l;
        pts.push([x, y]);
      });
      return pts;
    });
    return { wrist: [wx, wy], fingers: fingers };
  }

  // build the skeleton elements once
  var bones = [], joints = [];
  for (var i = 0; i < 5 * 4 + 4; i++) {
    var l = document.createElementNS(NS, "line"); l.setAttribute("class", "vf-bone"); handG.appendChild(l); bones.push(l);
  }
  for (var j = 0; j < 21; j++) {
    var c = document.createElementNS(NS, "circle");
    c.setAttribute("r", (j % 4 === 0 && j > 0) ? 3.4 : 3.2);
    c.setAttribute("class", (j % 4 === 0 && j > 0) ? "vf-tip" : "vf-joint");
    handG.appendChild(c); joints.push(c);
  }

  function drawHand(h) {
    var b = 0, k = 0;
    var setLine = function (p, q) {
      var el = bones[b++];
      el.setAttribute("x1", p[0].toFixed(1)); el.setAttribute("y1", p[1].toFixed(1));
      el.setAttribute("x2", q[0].toFixed(1)); el.setAttribute("y2", q[1].toFixed(1));
    };
    h.fingers.forEach(function (f, fi) {
      setLine(h.wrist, f[0]);
      for (var s = 0; s < 3; s++) setLine(f[s], f[s + 1]);
      if (fi > 0 && fi < 4) setLine(f[0], h.fingers[fi + 1][0]); // palm knuckle line
    });
    var setJ = function (p) { joints[k].setAttribute("cx", p[0].toFixed(1)); joints[k].setAttribute("cy", p[1].toFixed(1)); k++; };
    setJ(h.wrist);
    h.fingers.forEach(function (f) { f.forEach(setJ); });
    contacts[0].setAttribute("cx", h.fingers[0][3][0]); contacts[0].setAttribute("cy", h.fingers[0][3][1]);
    contacts[1].setAttribute("cx", h.fingers[1][3][0]); contacts[1].setAttribute("cy", h.fingers[1][3][1]);
  }

  function placeCup(cx, by, op) {
    cupG.setAttribute("transform", "translate(" + (cx - 200).toFixed(1) + " " + (by - 213).toFixed(1) + ")");
    cupG.style.opacity = op;
  }

  // keyframes: wrist x, wrist y, angle, curl, cup x, cup base y, cup opacity
  var K = {
    start:   [470, 378, -2.45, 0.05, 200, 213, 1],
    reached: [298, 226, -2.5, 0.1, 200, 213, 1],
    grasped: [294, 222, -2.5, 0.72, 200, 213, 1],
    lifted:  [294, 160, -2.45, 0.72, 200, 151, 1],
    placed:  [214, 232, -2.4, 0.72, 120, 223, 1],
    released:[240, 252, -2.4, 0.08, 120, 223, 1],
    out:     [470, 378, -2.45, 0.05, 120, 223, 0]
  };
  var PHASES = [
    { from: "start", to: "reached", ms: 1700, seg: 0, label: "reach" },
    { from: "reached", to: "grasped", ms: 900, seg: 1, label: "grasp", contact: true },
    { from: "grasped", to: "lifted", ms: 1100, seg: 2, label: "lift", contact: true },
    { from: "lifted", to: "placed", ms: 1600, seg: 3, label: "place", contact: true },
    { from: "placed", to: "released", ms: 900, seg: 4, label: "release" },
    { from: "released", to: "out", ms: 1300, seg: -1, label: "idle" }
  ];
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var lerp = function (a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); };

  function render(state, phase) {
    drawHand(handPoints(state[0], state[1], state[2], state[3]));
    placeCup(state[4], state[5], state[6]);
    segs.forEach(function (s, i) { s.classList.toggle("active", i === phase.seg); });
    actionText.textContent = phase.label;
    contacts.forEach(function (c) { c.classList.toggle("on", !!phase.contact); });
  }

  if (reduce) {
    render(K.grasped, PHASES[1]);
    return;
  }

  var t0 = null, clock0 = performance.now();
  var total = PHASES.reduce(function (s, p) { return s + p.ms; }, 0);
  var running = true;

  function frame(now) {
    if (!running) return;
    if (t0 === null) t0 = now;
    var t = (now - t0) % total, acc = 0, ph = PHASES[0], local = 0;
    for (var p = 0; p < PHASES.length; p++) {
      if (t < acc + PHASES[p].ms) { ph = PHASES[p]; local = (t - acc) / PHASES[p].ms; break; }
      acc += PHASES[p].ms;
    }
    var st = lerp(K[ph.from], K[ph.to], ease(local));
    // cup fades back in at its start while the hand is out of frame
    if (ph.from === "released") st[6] = local < .5 ? 1 - local * 2 : 0;
    if (ph.from === "start" && local < .3) { st[4] = 200; st[5] = 213; st[6] = local / .3; }
    render(st, ph);
    var secs = (now - clock0) / 1000 + 12;
    var m = Math.floor(secs / 60), s = secs % 60;
    tc.textContent = "00:" + String(m).padStart(2, "0") + ":" + s.toFixed(2).padStart(5, "0");
    requestAnimationFrame(frame);
  }
  // pause when out of view
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis && !running) { running = true; t0 = null; requestAnimationFrame(frame); }
      else if (!vis) running = false;
    }).observe(vf);
  }
  requestAnimationFrame(frame);
})();
