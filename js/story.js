/* Hero "data story" — home page only (loaded after motion.js).

   The page already contains the finished dashboard as plain HTML (see
   scripts/lib/hero-story.mjs), so with JS off, a failing script, or
   prefers-reduced-motion this file does nothing and everything is correct.
   When motion is allowed it adds "story-live" to the section, builds the
   loose "spreadsheet" entries from the JSON block in the page, and lets the
   scroll position drive them: Collect -> Clean -> Organize -> Decide.

   Notes on the motion rules (README, "Motion"): everything here moves with
   transform/opacity only (no layout changes while animating), the loop only
   runs while the section is on screen, and it does not start at all for
   prefers-reduced-motion. Unlike the reveal/grow helpers in motion.js it is
   scroll-linked rather than time-boxed, and the loose entries drift gently
   while they're loose — that is deliberate.

   Top-level `var`/`function` on purpose (classic script, same as
   motion.js): tests/story.test.mjs loads it with node:vm and calls the pure
   helpers directly. */

var STORY_STAGE_AT = [0, 0.13, 0.67];
var STORY_DESKTOP_QUERY = "(min-width: 900px)";

function storyClamp(v, a, b) {
  var lo = a === undefined ? 0 : a;
  var hi = b === undefined ? 1 : b;
  return Math.min(hi, Math.max(lo, v));
}

function storyLerp(a, b, t) {
  return a + (b - a) * t;
}

function storyEase(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function storyEaseOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

/* Scroll position -> 0..1.
   sectionTop: the section's top relative to the viewport; headerH: height
   of the sticky site header; viewportH: window height; sectionH: the tall
   section's height; startOffset: how far down the section the stage starts
   sticking (0 on wide screens where the copy pins too; the copy's height on
   phones where the copy scrolls away first). */
function storyProgress(sectionTop, headerH, viewportH, sectionH, startOffset) {
  var range = sectionH - startOffset - (viewportH - headerH);
  if (range <= 0) return 1;
  return storyClamp((headerH - sectionTop - startOffset) / range);
}

/* Which of the three stages (0..2) a progress value falls in. */
function storyStageIndex(p) {
  var s = 0;
  for (var i = 0; i < STORY_STAGE_AT.length; i++) {
    if (p >= STORY_STAGE_AT[i] - 0.001) s = i;
  }
  return s;
}

/* Deterministic pseudo-random, so the loose entries start in the same
   places on every load and every resize. */
function storyRandom(seed) {
  var state = seed | 0;
  return function () {
    state = (state + 0x6d2b79f5) | 0;
    var t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Column widths (fractions of the table width). Narrower on phones. */
function storyColumns(width) {
  return width < 520 ? [0.3, 0.26, 0.23, 0.21] : [0.36, 0.22, 0.24, 0.18];
}

function storyBail() {
  document.documentElement.classList.remove("story-pre");
}

function initStory() {
  var section = document.querySelector("[data-story]");
  if (!section) return storyBail();
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return storyBail();

  var jsonEl = section.querySelector("[data-story-json]");
  var area = section.querySelector(".story-data");
  var dash = section.querySelector(".story-dash");
  var rail = section.querySelector("[data-story-rail]");
  var cap = section.querySelector("[data-story-cap]");
  var stage = section.querySelector(".story-stage");
  var copyWrap = section.querySelector(".story-copy-wrap");
  var header = document.querySelector(".site-header");
  if (!jsonEl || !area || !dash || !rail || !cap || !stage || !copyWrap) return storyBail();

  var data;
  try {
    data = JSON.parse(jsonEl.textContent);
  } catch (e) {
    return storyBail();
  }

  var fmt = new Intl.NumberFormat(document.documentElement.lang === "pt-BR" ? "pt-BR" : "en-US", { style: "currency", currency: "BRL" });
  var kpiEls = {
    paid: dash.querySelector('[data-kpi="paid"]'),
    open: dash.querySelector('[data-kpi="open"]'),
    average: dash.querySelector('[data-kpi="average"]'),
  };
  var barFills = Array.prototype.slice.call(dash.querySelectorAll(".story-bar-fill"));
  var barVals = barFills.map(function (el) {
    return parseFloat(el.getAttribute("data-pct")) || 0;
  });

  /* ----- build the loose entries -------------------------------------- */
  var cells = [];
  var heads = [];
  var junk = [];
  var rnd = storyRandom(7);

  data.rows.forEach(function (row, r) {
    row.messy.forEach(function (text, c) {
      var el = document.createElement("div");
      el.className = "story-cell";
      el.setAttribute("data-c", String(c));
      var sp = document.createElement("span");
      sp.textContent = text;
      el.appendChild(sp);
      area.appendChild(el);
      cells.push({
        el: el,
        sp: sp,
        r: r,
        c: c,
        messy: text,
        clean: row.clean[c],
        open: row.open,
        delay: ((r * 4 + c) / 32) * 0.5,
        phase: rnd() * 6.28,
        rot0: (rnd() - 0.5) * 28,
        scale0: 0.86 + rnd() * 0.26,
        isClean: null,
      });
    });
  });
  data.th.forEach(function (label, c) {
    var el = document.createElement("div");
    el.className = "story-th";
    el.setAttribute("data-c", String(c));
    el.textContent = label;
    area.appendChild(el);
    heads.push({ el: el, c: c, x: 0 });
  });
  data.junk.forEach(function (text) {
    var el = document.createElement("div");
    el.className = "story-junk";
    el.textContent = text;
    area.appendChild(el);
    junk.push({ el: el, phase: rnd() * 6.28, rot0: (rnd() - 0.5) * 24, x: 0, y: 0 });
  });

  var railBtns = data.stages.map(function (st, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.innerHTML = "<span>0" + (i + 1) + "</span><b></b>";
    b.querySelector("b").textContent = st[0];
    b.addEventListener("click", function () {
      goTo(STORY_STAGE_AT[i] + 0.01);
    });
    rail.appendChild(b);
    return b;
  });

  section.classList.add("story-live");
  document.documentElement.classList.add("story-ready");

  /* ----- measurements -------------------------------------------------- */
  var W = 0;
  var H = 0;
  var rowH = 0;
  var cols = storyColumns(0);
  var headerH = 65;
  var startOffset = 0;

  function isDesktop() {
    return window.matchMedia(STORY_DESKTOP_QUERY).matches;
  }

  function layout() {
    headerH = header ? header.getBoundingClientRect().height : 65;
    var desktop = isDesktop();
    var copyH = copyWrap.offsetHeight;
    section.style.setProperty("--copy-h", copyH + "px");
    startOffset = desktop ? 0 : copyH;

    var rect = area.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    rowH = H / 9;
    cols = storyColumns(W);
    var colX = [0];
    cols.forEach(function (f, i) {
      colX.push(colX[i] + f * W);
    });
    var rr = storyRandom(11);
    cells.forEach(function (k) {
      k.w = cols[k.c] * W;
      k.chip = storyClamp((k.messy.length * 7.2 + 22) / k.w, 0.3, 1);
      k.tx = colX[k.c];
      k.ty = (k.r + 1) * rowH;
      k.cx = rr() * Math.max(0, W - k.chip * k.w);
      k.cy = (rr() * 0.86 + 0.02) * H;
      k.el.style.width = k.w + "px";
      k.el.style.height = rowH + "px";
    });
    heads.forEach(function (h) {
      h.x = colX[h.c];
      h.el.style.width = cols[h.c] * W + "px";
      h.el.style.height = rowH + "px";
    });
    junk.forEach(function (j) {
      j.x = rr() * (W * 0.7);
      j.y = rr() * H * 0.9;
    });
  }

  function currentProgress() {
    var rect = section.getBoundingClientRect();
    return storyProgress(rect.top, headerH, window.innerHeight, section.offsetHeight, startOffset);
  }

  function goTo(p) {
    var rect = section.getBoundingClientRect();
    var range = section.offsetHeight - startOffset - (window.innerHeight - headerH);
    var targetTop = headerH - startOffset - range * p;
    window.scrollTo({ top: window.scrollY + rect.top - targetTop, behavior: "smooth" });
  }

  /* ----- render -------------------------------------------------------- */
  var stageShown = -1;
  var cur = 0;
  var target = 0;
  var running = false;
  var inView = false;

  function render(p) {
    var time = performance.now() / 1000;
    var t1 = storyClamp((p - 0.1) / 0.36);
    var t2 = storyClamp((p - 0.62) / 0.28);

    cells.forEach(function (k) {
      var l = storyClamp(t1 * 1.5 - k.delay);
      var e = storyEase(l);
      var dr = 1 - e;
      var side = k.r % 2 ? 1 : -1;
      /* rows swing in from alternating sides while they settle */
      var x = storyLerp(k.cx, k.tx, e) + side * Math.sin(e * Math.PI) * W * 0.1 + Math.sin(time * 0.7 + k.phase) * 22 * dr;
      var y = storyLerp(k.cy, k.ty, e) + Math.cos(time * 0.6 + k.phase) * 9 * dr;
      k.el.style.transform =
        "translate3d(" + x + "px," + y + "px,0) rotate(" + storyLerp(k.rot0, 0, e) + "deg) scale(" + storyLerp(k.scale0, 1, e) + ")";
      k.el.style.setProperty("--chip", storyLerp(k.chip, 1, e));
      k.el.style.setProperty("--chipo", 1 - storyClamp((e - 0.72) / 0.28));
      k.el.style.opacity = 1 - storyClamp(t2 * 3);
      var clean = l >= 0.9;
      if (clean !== k.isClean) {
        k.isClean = clean;
        k.sp.textContent = clean ? k.clean : k.messy;
        k.el.classList.toggle("is-clean", clean);
        k.el.classList.toggle("is-open", clean && k.open && k.c === 3);
      }
    });

    var headOpacity = storyClamp((t1 - 0.75) / 0.25) * (1 - storyClamp(t2 * 3));
    heads.forEach(function (h) {
      h.el.style.transform = "translate3d(" + h.x + "px,0,0)";
      h.el.style.opacity = headOpacity;
    });

    var junkOpacity = (1 - storyClamp(t1 * 2.2)) * (1 - storyClamp(t2 * 3));
    junk.forEach(function (j) {
      var x = j.x + Math.sin(time * 0.5 + j.phase) * 14;
      var y = j.y + Math.cos(time * 0.45 + j.phase) * 12;
      j.el.style.transform = "translate3d(" + x + "px," + y + "px,0) rotate(" + j.rot0 + "deg)";
      j.el.style.opacity = junkOpacity;
    });

    dash.style.opacity = storyEase(storyClamp((t2 - 0.3) / 0.4));
    var kv = storyEaseOut(storyClamp((t2 - 0.35) / 0.55));
    kpiEls.paid.textContent = fmt.format(data.totals.paid * kv);
    kpiEls.open.textContent = fmt.format(data.totals.open * kv);
    kpiEls.average.textContent = fmt.format(data.totals.average * kv);
    barFills.forEach(function (fill, i) {
      var g = storyEaseOut(storyClamp((t2 - 0.3 - i * 0.04) / 0.4));
      fill.style.transform = "scaleY(" + g * barVals[i] + ")";
    });

    var s = storyStageIndex(p);
    if (s !== stageShown) {
      stageShown = s;
      var st = data.stages[s];
      cap.textContent = "";
      var strong = document.createElement("strong");
      strong.textContent = st[0] + ". ";
      cap.appendChild(strong);
      cap.appendChild(document.createTextNode(st[1]));
      railBtns.forEach(function (bt, i) {
        if (i === s) bt.setAttribute("aria-current", "step");
        else bt.removeAttribute("aria-current");
        bt.classList.toggle("is-done", i < s);
      });
    }
  }

  function frame() {
    if (!inView) {
      running = false;
      return;
    }
    target = currentProgress();
    cur += (target - cur) * 0.14;
    if (Math.abs(target - cur) < 0.0004) cur = target;
    render(cur);
    window.requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    window.requestAnimationFrame(frame);
  }

  if (typeof IntersectionObserver === "function") {
    new IntersectionObserver(
      function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) start();
      },
      { threshold: 0 }
    ).observe(section);
  } else {
    inView = true;
  }

  var resizeTimer;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      layout();
      render(cur);
    }, 80);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      layout();
      render(cur);
    });
  }

  layout();
  cur = target = currentProgress();
  render(cur);
  if (inView) start();
  else if (typeof IntersectionObserver !== "function") start();
}

document.addEventListener("DOMContentLoaded", initStory);
