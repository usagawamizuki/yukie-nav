/* ============================================================
 * Yukie ACG 服务器状态页 · 交互脚本（零依赖，经典脚本，file:// 可开）
 * 模块：
 *   1. 工具函数与图标库
 *   2. 三套皮肤切换（glass 液态玻璃 / pixel 像素 / y2k 千禧复古）
 *   3. 背景粒子（按皮肤切换：花瓣星屑 / 像素块 / 镭射星与气泡）
 *   4. 内容渲染（探针卡片 / 关于 / 功能列表）
 *   5. 3D 倾斜与指针追光（仅玻璃与千禧皮肤）
 *   6. 服务器连通检测（探针 / 曲线 / 记录 / 自动刷新）
 *   7. 导航高亮、回到顶部、入场动效、Toast
 * ============================================================ */
(function () {
  "use strict";

  var CFG = window.YUKIE_NAV;
  if (!CFG) return;

  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var QUERY = (function () {
    try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; }
  })();
  var QUERY_THEME = QUERY.get("theme");
  var QUERY_SKIN = QUERY.get("skin");

  var KEYS = {
    skin: "yukie-nav:skin",
    fx: "yukie-nav:fx",
    interval: "yukie-nav:interval",
    history: "yukie-nav:history"
  };

  function getStore(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function setStore(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) { /* 隐私模式忽略 */ }
  }
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function formatTime(ts) {
    var d = new Date(ts);
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + ":" + pad2(d.getSeconds());
  }
  function formatDateTime(ts) {
    var d = new Date(ts);
    return pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + formatTime(ts);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---------- 1. 图标库（24×24 线性图标） ---------- */
  var ICONS = {
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="m18.6 15 .7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
    pixel: '<rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7" fill="currentColor" stroke="none"/><rect x="13.5" y="13.5" width="7" height="7"/>',
    disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M8.4 6.1a7.2 7.2 0 0 0-2.5 3.5"/><path d="M15.6 17.9a7.2 7.2 0 0 0 2.5-3.5"/>',
    home: '<path d="M3 10.6 12 3l9 7.6V20a1 1 0 0 1-1 1h-5.2v-6H9.2v6H4a1 1 0 0 1-1-1z"/>',
    news: '<rect x="3" y="4.6" width="18" height="15" rx="2.8"/><path d="M7 9h6M7 12.4h10M7 15.8h7"/>',
    userPlus: '<circle cx="9.2" cy="8" r="3.6"/><path d="M2.6 20c.7-3.4 3.3-5.1 6.6-5.1s5.9 1.7 6.6 5.1"/><path d="M19 7.5v6M16 10.5h6"/>',
    activity: '<path d="M2.6 12h4l2.6-6.6 4.6 13.2 2.6-6.6h5"/>',
    trend: '<path d="M3 17.5 9.2 11l4 4L20.5 7"/><path d="M15.5 6.8h5.2v5.2"/>',
    refresh: '<path d="M20 11.4A8 8 0 0 0 5.6 6.8L4 8.4"/><path d="M4 4.4v4h4"/><path d="M4 12.6a8 8 0 0 0 14.4 4.6L20 15.6"/><path d="M20 19.6v-4h-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.2v5l3.2 2"/>',
    trash: '<path d="M4 7h16M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7M6.5 7l.8 12a1.6 1.6 0 0 0 1.6 1.5h6.2a1.6 1.6 0 0 0 1.6-1.5l.8-12M10 11v5.5M14 11v5.5"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16V5a2 2 0 0 1 2-2h11"/>',
    check: '<path d="m5 12.6 4.4 4.4L19 7.4"/>',
    arrowUpRight: '<path d="M7 17 17 7M9 7h8v8"/>',
    server: '<rect x="3.4" y="4" width="17.2" height="6.4" rx="2"/><rect x="3.4" y="13.6" width="17.2" height="6.4" rx="2"/><circle cx="7.2" cy="7.2" r=".9" fill="currentColor" stroke="none"/><circle cx="7.2" cy="16.8" r=".9" fill="currentColor" stroke="none"/>',
    list: '<path d="M8 6.5h12M8 12h12M8 17.5h12"/><circle cx="4" cy="6.5" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="17.5" r="1" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.4"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  /* ---------- Toast ---------- */
  function toast(message, state) {
    var wrap = $("#toasts");
    if (!wrap) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("data-state", state || "idle");
    el.textContent = message;
    wrap.appendChild(el);
    while (wrap.children.length > 3) wrap.removeChild(wrap.firstElementChild);
    window.setTimeout(function () {
      el.classList.add("is-out");
      window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 330);
    }, 3200);
  }

  function scrollToId(id) {
    var target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  /* ---------- 2. 三套皮肤 ---------- */
  var SKINS = {
    glass: { name: "液态玻璃", color: { light: "#eef1ff", dark: "#0b0d22" } },
    pixel: { name: "像素风格", color: { light: "#0d1030", dark: "#0d1030" } },
    y2k:   { name: "千禧复古", color: { light: "#cfe6ff", dark: "#cfe6ff" } }
  };
  var fxApi = null;
  var tiltApi = null;

  function systemDark() {
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function currentSkin() {
    var s = root.dataset.skin;
    if (s === "pixel" || s === "y2k" || s === "glass") return s;
    if (QUERY_SKIN === "pixel" || QUERY_SKIN === "y2k" || QUERY_SKIN === "glass") return QUERY_SKIN;
    return "glass";
  }

  function applySkin(skin, persist) {
    if (!SKINS[skin]) skin = "glass";
    root.dataset.skin = skin;
    if (skin === "glass") {
      root.dataset.theme = (QUERY_THEME === "dark" || QUERY_THEME === "light") ? QUERY_THEME : (systemDark() ? "dark" : "light");
    } else {
      root.dataset.theme = "light";
    }
    var meta = $('meta[name="theme-color"]');
    if (meta) {
      var c = SKINS[skin].color[root.dataset.theme] || SKINS[skin].color.light;
      meta.setAttribute("content", c);
    }
    $$(".skin-btn").forEach(function (b) {
      var on = b.getAttribute("data-skin-btn") === skin;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (persist) setStore(KEYS.skin, skin);
    if (fxApi) fxApi.refreshTheme();
    if (tiltApi) tiltApi.reset();
  }

  function initSkins() {
    /* 首屏前内联脚本已写入 data-skin；这里同步按钮、meta 与系统主题监听 */
    applySkin(currentSkin(), false);

    $$(".skin-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-skin-btn");
        if (!SKINS[target] || target === currentSkin()) return;
        applySkin(target, true);
        toast("已切换到「" + SKINS[target].name + "」", "idle");
      });
    });

    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onMq = function () {
        if (currentSkin() === "glass" && QUERY_THEME !== "dark" && QUERY_THEME !== "light") applySkin("glass", false);
      };
      if (mq.addEventListener) mq.addEventListener("change", onMq);
      else if (mq.addListener) mq.addListener(onMq);
    }
  }

  /* ---------- 3. 背景粒子（按皮肤切换形态） ---------- */
  function initFx() {
    var canvas = $("#fx");
    if (!canvas) return null;
    var ctx = canvas.getContext("2d");
    if (!ctx) return null;

    var PETAL_LIGHT = ["255,158,200", "255,186,216", "196,170,255", "255,216,235", "168,214,255"];
    var PETAL_DARK = ["255,146,196", "186,160,255", "140,200,255", "255,176,214", "150,170,255"];
    var STAR_LIGHT = ["255,205,110", "255,150,195", "140,205,255"];
    var STAR_DARK = ["255,224,150", "186,208,255", "255,170,210"];
    var PX_COLORS = ["#7c9bff", "#4de2ff", "#ff7eb6", "#ffe066", "#57e389", "#b59bff"];
    var Y2K_SPARK = ["255,255,255", "255,233,74", "255,138,216", "127,208,255", "182,140,255"];
    var Y2K_BUBBLE = ["120,190,255", "255,160,225", "180,150,255"];

    var parts = [];
    var w = 0, h = 0, dpr = 1;
    var raf = 0, last = 0, time = 0, running = false;
    var on = root.dataset.fx !== "off" && getStore(KEYS.fx) !== "0" && !reduceMotion;
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    function rand(a, b) { return a + Math.random() * (b - a); }
    function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
    function isDark() { return root.dataset.theme === "dark"; }

    function hexToRgba(hex, a) {
      var n = parseInt(hex.slice(1), 16);
      return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
    }

    function makePetal(initial) {
      var size = rand(6, 13);
      return {
        kind: "petal",
        x: rand(-40, w + 40),
        y: initial ? rand(-h * 0.25, h) : rand(-h * 0.2, -30),
        size: size, vy: rand(16, 40) * (size / 10), vx: rand(-14, 10),
        rot: rand(0, Math.PI * 2), vr: rand(-0.9, 0.9),
        flip: rand(0, Math.PI * 2), fs: rand(0.6, 1.8),
        sway: rand(0.4, 1.1), wander: 16, phase: rand(0, Math.PI * 2),
        depth: rand(0.35, 1), alpha: rand(0.32, 0.72),
        color: pick(isDark() ? PETAL_DARK : PETAL_LIGHT)
      };
    }
    function makeGlassStar() {
      return {
        kind: "star",
        x: rand(0, w), y: rand(0, Math.max(120, h * 0.96)), size: rand(3, 7.5),
        vx: 0, vy: 0, rot: rand(-0.3, 0.3), vr: 0, flip: 0, fs: 0, sway: 0, wander: 0,
        phase: rand(0, Math.PI * 2), speed: rand(0.8, 2.2),
        depth: rand(0.2, 0.9), alpha: 1,
        color: pick(isDark() ? STAR_DARK : STAR_LIGHT)
      };
    }
    function makeBlock(initial) {
      var sz = Math.round(rand(3, 6.4));
      return {
        kind: "block",
        x: Math.round(rand(-30, w + 30)),
        y: initial ? rand(-h * 0.15, h) : rand(-70, -16),
        size: sz, vy: Math.round(rand(16, 36)), vx: (Math.random() < 0.5 ? -1 : 1) * Math.round(rand(2, 9)),
        rot: 0, vr: 0, flip: 0, fs: 0, sway: 0, wander: 0,
        phase: rand(0, Math.PI * 2), depth: rand(0.3, 1), alpha: rand(0.45, 0.9),
        color: pick(PX_COLORS)
      };
    }
    function makePxStar() {
      return {
        kind: "pxstar",
        x: Math.round(rand(0, w)), y: Math.round(rand(0, Math.max(120, h * 0.92))),
        size: Math.round(rand(2, 4)), vx: 0, vy: 0, rot: 0, vr: 0, flip: 0, fs: 0, sway: 0, wander: 0,
        phase: rand(0, Math.PI * 2), speed: rand(0.9, 2.4),
        depth: rand(0.2, 0.8), alpha: 1,
        color: pick(PX_COLORS)
      };
    }
    function makeSparkle(initial) {
      return {
        kind: "sparkle",
        x: rand(0, w), y: initial ? rand(0, h) : rand(-40, -10), size: rand(5, 12),
        vx: rand(-6, 6), vy: rand(8, 22), rot: rand(-0.4, 0.4), vr: rand(-0.3, 0.3),
        flip: 0, fs: 0, sway: 0, wander: 0, phase: rand(0, Math.PI * 2), speed: rand(0.8, 2.0),
        depth: rand(0.3, 0.95), alpha: 1,
        color: pick(Y2K_SPARK)
      };
    }
    function makeBubble(initial) {
      return {
        kind: "bubble",
        x: rand(0, w), y: initial ? rand(0, h) : rand(h + 10, h + 60), size: rand(6, 22),
        vx: rand(-5, 5), vy: -rand(8, 22), rot: 0, vr: 0, flip: 0, fs: 0,
        sway: rand(0.5, 1.2), wander: 10, phase: rand(0, Math.PI * 2), speed: 0,
        depth: rand(0.3, 0.9), alpha: rand(0.4, 0.75),
        color: pick(Y2K_BUBBLE)
      };
    }

    function spawn(skin, initial) {
      if (skin === "pixel") return Math.random() < 0.7 ? makeBlock(initial) : makePxStar();
      if (skin === "y2k") return Math.random() < 0.66 ? makeSparkle(initial) : makeBubble(initial);
      return Math.random() < 0.62 ? makePetal(initial) : makeGlassStar();
    }
    function respawn(p) {
      if (p.kind === "petal") return makePetal(false);
      if (p.kind === "block") return makeBlock(false);
      if (p.kind === "sparkle") return makeSparkle(false);
      if (p.kind === "bubble") return makeBubble(false);
      return p;
    }
    function targetCount() {
      var pw = w || window.innerWidth;
      var s = currentSkin();
      if (s === "pixel") return clamp(Math.round(pw / 52), 14, 34);
      if (s === "y2k") return clamp(Math.round(pw / 58), 12, 28);
      return clamp(Math.round(pw / 62), 12, 26);
    }
    function syncCounts() {
      var n = targetCount();
      var skin = currentSkin();
      while (parts.length < n) parts.push(spawn(skin, true));
      if (parts.length > n) parts.length = n;
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncCounts();
    }

    function draw(p) {
      var still = p.kind === "block" || p.kind === "pxstar";
      var px = p.x + pointer.x * p.depth * (still ? 12 : 26);
      var py = p.y + pointer.y * p.depth * (still ? 8 : 18);
      var tw, r, flip, sz, u, cx, cy;

      if (p.kind === "petal") {
        flip = Math.cos(p.flip);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.scale(1, (flip < 0 ? -1 : 1) * Math.max(0.22, Math.abs(flip)));
        sz = p.size;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(sz * 0.58, -sz * 0.52, sz * 1.18, -sz * 0.28, sz * 1.3, sz * 0.1);
        ctx.bezierCurveTo(sz * 1.02, sz * 0.56, sz * 0.34, sz * 0.5, 0, 0);
        ctx.closePath();
        ctx.fillStyle = "rgba(" + p.color + "," + p.alpha + ")";
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "star" || p.kind === "sparkle") {
        tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * (p.speed || 1) + p.phase));
        r = p.size;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.scale(tw, tw);
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + p.color + "," + ((p.kind === "sparkle" ? 0.14 : 0.1) * tw).toFixed(3) + ")";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
        ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
        ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
        ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
        ctx.fillStyle = "rgba(" + p.color + "," + ((p.kind === "sparkle" ? 0.95 : 0.85) * tw).toFixed(3) + ")";
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "block") {
        cx = Math.round(px); cy = Math.round(py);
        ctx.fillStyle = hexToRgba(p.color, p.alpha);
        ctx.fillRect(cx, cy, p.size, p.size);
        ctx.fillStyle = "rgba(255,255,255," + (p.alpha * 0.35).toFixed(3) + ")";
        ctx.fillRect(cx, cy, Math.max(1, p.size - 2), 1);
      } else if (p.kind === "pxstar") {
        tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * p.speed + p.phase));
        u = p.size; cx = Math.round(px); cy = Math.round(py);
        ctx.fillStyle = hexToRgba(p.color, (0.35 + 0.65 * tw) * p.alpha);
        ctx.fillRect(cx, cy, u, u);
        ctx.fillRect(cx - u, cy, u, u);
        ctx.fillRect(cx + u, cy, u, u);
        ctx.fillRect(cx, cy - u, u, u);
        ctx.fillRect(cx, cy + u, u, u);
        if (tw > 0.75) {
          ctx.fillStyle = "rgba(255,255,255,.85)";
          ctx.fillRect(cx, cy, u, u);
        }
      } else if (p.kind === "bubble") {
        ctx.save();
        ctx.translate(px, py);
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + p.color + "," + (p.alpha * 0.14).toFixed(3) + ")";
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = "rgba(" + p.color + "," + (p.alpha * 0.85).toFixed(3) + ")";
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.62, Math.PI * 1.08, Math.PI * 1.5);
        ctx.lineWidth = Math.max(1.2, p.size * 0.14);
        ctx.strokeStyle = "rgba(255,255,255,.9)";
        ctx.stroke();
        ctx.restore();
      }
    }

    function frame(now) {
      raf = 0;
      if (!running) return;
      var dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      time += dt;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (p.vx || p.vy) {
          p.x += (p.vx + (p.wander ? Math.sin(time * p.sway + p.phase) * p.wander : 0)) * dt;
          p.y += p.vy * dt;
        }
        if (p.vr) p.rot += p.vr * dt;
        if (p.fs) p.flip += p.fs * dt;

        if (p.vy > 0) {
          if (p.y > h + 50) { p = parts[i] = respawn(p); }
          else if (p.x > w + 70) p.x = -60; else if (p.x < -70) p.x = w + 60;
        } else if (p.vy < 0) {
          if (p.y < -60) { p = parts[i] = respawn(p); }
          else if (p.x > w + 70) p.x = -60; else if (p.x < -70) p.x = w + 60;
        }
        draw(p);
      }
      raf = window.requestAnimationFrame(frame);
    }

    function start() {
      if (running || !on) return;
      running = true;
      last = 0;
      resize();
      raf = window.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, w, h);
    }

    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      if (!running) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    }, { passive: true });

    window.addEventListener("pointermove", function (e) {
      pointer.tx = (e.clientX / (w || window.innerWidth) - 0.5) * 2;
      pointer.ty = (e.clientY / (h || window.innerHeight) - 0.5) * 2;
    }, { passive: true });
    document.addEventListener("pointerleave", function () { pointer.tx = 0; pointer.ty = 0; });

    document.addEventListener("visibilitychange", function () {
      if (!running) return;
      if (document.hidden) {
        if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
        last = 0;
      } else if (!raf) {
        raf = window.requestAnimationFrame(frame);
      }
    });

    if (on) start();

    return {
      isOn: function () { return on; },
      toggle: function () {
        on = !on;
        if (on) start(); else stop();
        setStore(KEYS.fx, on ? "1" : "0");
        return on;
      },
      refreshTheme: function () {
        parts = [];
        if (running) syncCounts();
      }
    };
  }

  /* ---------- 4. 内容渲染 ---------- */
  function renderAbout() {
    var tags = $("#tagCloud");
    if (tags) {
      var tf = document.createDocumentFragment();
      (CFG.site.keywords || []).forEach(function (k) {
        var s = document.createElement("span");
        s.className = "tag";
        s.textContent = k;
        tf.appendChild(s);
      });
      tags.appendChild(tf);
    }

    var list = $("#featureList");
    if (list) {
      var ff = document.createDocumentFragment();
      (CFG.features || []).forEach(function (f) {
        var acc = CFG.accents[f.accent] || CFG.accents.indigo;
        var li = document.createElement("li");
        li.className = "feature";
        li.innerHTML =
          '<span class="ico-tile" style="--a:' + acc[0] + ";--b:" + acc[1] + '" aria-hidden="true">' + icon(f.icon) + "</span>" +
          '<div class="feature-body"><b>' + esc(f.title) + "</b><span>" + esc(f.text) + "</span></div>";
        ff.appendChild(li);
      });
      list.appendChild(ff);
    }

    var copyBtn = $("#copySite");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var textEl = $("#copySiteText");
        copyText(CFG.site.url).then(function (ok) {
          if (!ok) { toast("复制失败，请手动复制网址", "offline"); return; }
          toast("已复制站点网址：" + CFG.site.url, "online");
          if (textEl) {
            textEl.textContent = "已复制";
            window.setTimeout(function () { textEl.textContent = "复制网址"; }, 1500);
          }
        });
      });
    }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  /* ---------- 5. 3D 倾斜 + 指针追光（像素皮肤下自动关闭） ---------- */
  function initTilt() {
    if (!finePointer || reduceMotion) return null;
    var current = null;
    var rafId = 0;
    var lastEvt = null;

    function clear() {
      if (current) {
        current.classList.remove("is-tilting");
        current.style.removeProperty("--rx");
        current.style.removeProperty("--ry");
        current.style.removeProperty("--mx");
        current.style.removeProperty("--my");
        current._rect = null;
      }
      current = null;
    }

    function onMove(e) {
      if (root.dataset.skin === "pixel") { if (current) clear(); return; }
      lastEvt = e;
      if (rafId) return;
      rafId = window.requestAnimationFrame(function () {
        rafId = 0;
        var ev = lastEvt;
        if (!ev || root.dataset.skin === "pixel") return;
        var target = ev.target && ev.target.closest ? ev.target.closest(".tilt") : null;
        if (target !== current) {
          clear();
          current = target;
          if (current) {
            current._rect = current.getBoundingClientRect();
            current.classList.add("is-tilting");
          }
        }
        if (!current) return;
        var r = current._rect || current.getBoundingClientRect();
        var px = (ev.clientX - r.left) / Math.max(1, r.width);
        var py = (ev.clientY - r.top) / Math.max(1, r.height);
        var max = parseFloat(current.getAttribute("data-tilt") || "7");
        if (root.dataset.skin === "y2k") max = Math.min(max, 4);
        current.style.setProperty("--rx", ((0.5 - py) * max * 1.3).toFixed(2) + "deg");
        current.style.setProperty("--ry", ((px - 0.5) * max * 1.3).toFixed(2) + "deg");
        current.style.setProperty("--mx", Math.round(ev.clientX - r.left) + "px");
        current.style.setProperty("--my", Math.round(ev.clientY - r.top) + "px");
      });
    }

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointercancel", clear);
    document.addEventListener("pointerleave", clear);
    window.addEventListener("scroll", function () {
      if (current) current._rect = current.getBoundingClientRect();
    }, { passive: true });
    window.addEventListener("blur", clear);

    return { reset: clear };
  }

  /* ---------- 6. 服务器连通检测 ---------- */
  var probeCfg = CFG.probe;
  var P = {
    overall: "idle",           // idle | probing | online | degraded | offline
    busy: false,
    endpoints: probeCfg.endpoints.map(function (ep) {
      return {
        id: ep.id, name: ep.name, url: ep.url, hint: ep.hint || "", desc: ep.desc || "",
        icon: ep.icon || "server", accent: ep.accent || "indigo", main: !!ep.main,
        state: "idle", ms: null, reason: null
      };
    }),
    history: [],
    lastCheck: null,
    interval: probeCfg.interval,
    nextAt: 0,
    timer: 0
  };
  var epUI = [];
  var ui = {};

  function probeOne(ep) {
    return new Promise(function (resolve) {
      var timeout = probeCfg.timeout || 8000;
      var ctrl = new AbortController();
      var timedOut = false;
      var timer = window.setTimeout(function () {
        timedOut = true;
        try { ctrl.abort(); } catch (e) {}
      }, timeout);
      var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
      var sep = ep.url.indexOf("?") === -1 ? "?" : "&";
      var url = ep.url + sep + "_probe=" + Date.now();

      fetch(url, {
        mode: "no-cors",
        cache: "no-store",
        credentials: "omit",
        redirect: "follow",
        signal: ctrl.signal
      }).then(function () {
        var ms = Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0);
        window.clearTimeout(timer);
        try { ctrl.abort(); } catch (e) {}
        resolve({ ok: true, ms: Math.max(1, ms), reason: null });
      }).catch(function () {
        window.clearTimeout(timer);
        var elapsed = ((window.performance && performance.now) ? performance.now() : Date.now()) - t0;
        resolve({ ok: false, ms: null, reason: timedOut || elapsed >= timeout - 40 ? "timeout" : "network" });
      });
    });
  }

  function loadHistory() {
    try {
      var arr = JSON.parse(getStore(KEYS.history) || "[]");
      if (Array.isArray(arr)) {
        return arr.filter(function (h) { return h && typeof h.t === "number"; }).slice(-probeCfg.historyLimit);
      }
    } catch (e) {}
    return [];
  }
  function saveHistory() {
    try { setStore(KEYS.history, JSON.stringify(P.history)); } catch (e) {}
  }

  function buildEndpoints() {
    ui.epList = $("#endpointList");
    if (!ui.epList) return;
    P.endpoints.forEach(function (ep, idx) {
      var acc = CFG.accents[ep.accent] || CFG.accents.indigo;
      var card = document.createElement("article");
      card.className = "probe glass tilt";
      card.setAttribute("data-state", "idle");
      card.setAttribute("data-tilt", "6");
      card.style.setProperty("--a", acc[0]);
      card.style.setProperty("--b", acc[1]);
      card.style.setProperty("--i", idx);
      card.innerHTML =
        '<div class="probe-top">' +
          '<span class="ico-tile" aria-hidden="true">' + icon(ep.icon) + "</span>" +
          '<div class="probe-id">' +
            '<h3 class="probe-name">' + esc(ep.name) + (ep.main ? '<span class="probe-tag">主入口</span>' : "") + "</h3>" +
            '<span class="probe-hint">' + esc(ep.hint) + "</span>" +
          "</div>" +
          '<span class="probe-badge">待检测</span>' +
        "</div>" +
        '<p class="probe-desc">' + esc(ep.desc) + "</p>" +
        '<div class="probe-readout"><span class="probe-ms">--<small>ms</small></span><span class="probe-note">等待检测</span></div>' +
        '<div class="probe-bar" aria-hidden="true"><i></i></div>';
      ui.epList.appendChild(card);
      epUI.push({
        root: card,
        ms: card.querySelector(".probe-ms"),
        note: card.querySelector(".probe-note"),
        badge: card.querySelector(".probe-badge"),
        bar: card.querySelector(".probe-bar i")
      });
    });
  }

  function syncEndpoint(i) {
    var ep = P.endpoints[i];
    var u = epUI[i];
    if (!u) return;
    u.root.setAttribute("data-state", ep.state);
    var ratio = 0;
    if (ep.state === "online") {
      u.ms.innerHTML = ep.ms + "<small>ms</small>";
      u.note.textContent = "往返耗时";
      u.badge.textContent = "在线";
      ratio = Math.max(10, Math.min(100, Math.round(ep.ms / 800 * 100)));
    } else if (ep.state === "offline") {
      u.ms.innerHTML = "--<small>ms</small>";
      u.note.textContent = ep.reason === "timeout" ? "连接超时" : "连接失败";
      u.badge.textContent = "不可达";
      ratio = 100;
    } else if (ep.state === "probing") {
      u.ms.innerHTML = "--<small>ms</small>";
      u.note.textContent = "正在探测…";
      u.badge.textContent = "检测中";
    } else {
      u.ms.innerHTML = "--<small>ms</small>";
      u.note.textContent = "等待检测";
      u.badge.textContent = "待检测";
    }
    u.bar.style.width = ratio + "%";
    u.root.title = ep.name + " · " + ep.hint + " · " + u.badge.textContent;
  }

  function renderLog() {
    if (!ui.logList) return;
    var rows = P.history.slice(-8).reverse();
    if (!rows.length) {
      ui.logList.innerHTML = "";
      if (ui.logEmpty) ui.logEmpty.hidden = false;
      return;
    }
    if (ui.logEmpty) ui.logEmpty.hidden = true;
    var html = "";
    rows.forEach(function (h, i) {
      var ok = h.ok && h.ms != null;
      html +=
        '<li class="log-row" data-state="' + (ok ? "online" : "offline") + '" style="--i:' + i + '">' +
          '<span class="log-dot" aria-hidden="true"></span>' +
          '<span class="log-time">' + formatDateTime(h.t) + "</span>" +
          '<span class="log-ms">' + (ok ? h.ms + " ms" : "—") + "</span>" +
          '<span class="log-badge">' + (ok ? "在线" : "不可达") + "</span>" +
        "</li>";
    });
    ui.logList.innerHTML = html;
  }

  function qualityText(ms) {
    if (ms < 200) return "响应极速，访问体验非常顺畅";
    if (ms < 500) return "响应良好，可以顺畅访问";
    if (ms < 1000) return "响应一般，仍可正常访问";
    return "响应较慢，页面加载可能需要等待";
  }

  function describeOverall(state) {
    var main = P.endpoints.filter(function (e) { return e.main; })[0] || P.endpoints[0];
    if (state === "online") {
      return {
        label: "服务器在线", short: "在线",
        sub: qualityText(main.ms || 0) + " · " + formatTime(P.lastCheck || Date.now())
      };
    }
    if (state === "degraded") {
      var bad = P.endpoints.filter(function (e) { return !e.main && e.state === "offline"; }).map(function (e) { return "「" + e.name + "」"; });
      var badText = bad.length > 1 ? bad[0] + "等 " + bad.length + " 个入口" : (bad[0] || "部分入口");
      return {
        label: "部分服务异常", short: "部分异常",
        sub: (main.ms ? "主站可正常访问（" + main.ms + " ms），但" : "主站可访问，但") + badText + "暂时无法连通"
      };
    }
    if (state === "offline") {
      return {
        label: "无法连通服务器", short: "离线",
        sub: main.reason === "timeout"
          ? "连接超时（超过 " + Math.round((probeCfg.timeout || 8000) / 1000) + " 秒），请检查网络或代理设置"
          : "无法与服务器建立连接，请检查网络后重试"
      };
    }
    return {
      label: "正在检测…", short: "检测中",
      sub: "正在连接各入口，请稍候"
    };
  }

  function fmtMetric(val, unit) {
    return (val == null ? "--" : val) + "<small>" + unit + "</small>";
  }

  function renderChart() {
    var svg = ui.chart;
    if (!svg) return;
    var hist = P.history;
    var W = 640, H = 190, padL = 12, padR = 54, padT = 20, padB = 24;
    var okPts = hist.filter(function (h) { return h.ok && h.ms != null; });
    var avg = okPts.length ? Math.round(okPts.reduce(function (sum, h) { return sum + h.ms; }, 0) / okPts.length) : null;

    if (ui.chartHint) {
      ui.chartHint.textContent = hist.length
        ? "最近 " + hist.length + " 次" + (avg != null ? " · 平均 " + avg + " ms" : "")
        : "最近 0 次检测";
    }

    if (!hist.length) {
      svg.innerHTML = '<text x="' + W / 2 + '" y="' + (H / 2 + 4) + '" text-anchor="middle" font-size="12" fill="currentColor" stroke="none" opacity="0.55">暂无检测记录，点击「立即检测」试试</text>';
      return;
    }

    var maxOk = okPts.length ? Math.max.apply(null, okPts.map(function (h) { return h.ms; })) : 0;
    var maxMs = Math.max(200, Math.ceil((maxOk * 1.2) / 50) * 50);
    var n = hist.length;
    var base = H - padB;
    function xAt(i) { return n === 1 ? (padL + W - padR) / 2 : padL + (i * (W - padL - padR)) / (n - 1); }
    function yAt(ms) { return base - Math.min(ms, maxMs) / maxMs * (H - padT - padB); }

    var s = "";
    s += '<defs>' +
      '<linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#7b8cff" stop-opacity="0.36"/>' +
        '<stop offset="100%" stop-color="#7b8cff" stop-opacity="0"/>' +
      "</linearGradient>" +
      '<linearGradient id="chartStroke" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0%" stop-color="#67d4f5"/>' +
        '<stop offset="55%" stop-color="#7b8cff"/>' +
        '<stop offset="100%" stop-color="#ff95c8"/>' +
      "</linearGradient>" +
    "</defs>";

    [padT, (padT + base) / 2, base].forEach(function (y) {
      s += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="3 5" stroke-linecap="round"/>';
    });
    var ticks = [
      { y: padT, v: maxMs },
      { y: (padT + base) / 2, v: Math.round(maxMs / 2) },
      { y: base, v: 0 }
    ];
    ticks.forEach(function (t) {
      s += '<text x="' + (W - padR + 6) + '" y="' + (t.y + 3.2).toFixed(1) + '" font-size="10" fill="currentColor" stroke="none" opacity="0.6">' + t.v + (t.v === maxMs ? " ms" : "") + "</text>";
    });

    /* 平均延迟虚线 */
    if (avg != null) {
      var ya = yAt(avg);
      s += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + ya.toFixed(1) + '" y2="' + ya.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.34" stroke-width="1.4" stroke-dasharray="6 6" stroke-linecap="round"/>';
    }

    var pts = hist.map(function (h, i) {
      return { x: xAt(i), y: h.ok && h.ms != null ? yAt(h.ms) : null, ok: !!h.ok };
    });

    /* 连续在线点连成折线 + 面积；离线点断开 */
    var runs = [], run = [];
    pts.forEach(function (p) {
      if (p.y != null) { run.push(p); }
      else if (run.length) { runs.push(run); run = []; }
    });
    if (run.length) runs.push(run);

    runs.forEach(function (r) {
      var line = r.map(function (p, i) { return (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1); }).join(" ");
      if (r.length > 1) {
        s += '<path d="' + line + " L" + r[r.length - 1].x.toFixed(1) + " " + base + " L" + r[0].x.toFixed(1) + " " + base + ' Z" fill="url(#chartFill)" stroke="none"/>';
        s += '<path d="' + line + '" fill="none" stroke="url(#chartStroke)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
      }
    });

    pts.forEach(function (p) {
      if (!p.ok) {
        s += '<circle cx="' + p.x.toFixed(1) + '" cy="' + base + '" r="3.4" fill="#ef4d75" stroke="#ffffff" stroke-width="1"/>';
      }
    });

    var last = pts[pts.length - 1];
    if (last && last.ok && last.y != null) {
      s += '<circle cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="8" fill="url(#chartStroke)" opacity="0.22" stroke="none"/>';
      s += '<circle cx="' + last.x.toFixed(1) + '" cy="' + last.y.toFixed(1) + '" r="3.6" fill="#ffffff" stroke="url(#chartStroke)" stroke-width="2.6"/>';
    }
    svg.innerHTML = s;
  }

  function updateCountdown() {
    if (!ui.nextCheck) return;
    if (!P.interval) { ui.nextCheck.textContent = "已关闭"; return; }
    if (!P.nextAt) { ui.nextCheck.textContent = "--"; return; }
    if (P.busy) { ui.nextCheck.textContent = "检测中…"; return; }
    var sec = Math.max(0, Math.ceil((P.nextAt - Date.now()) / 1000));
    ui.nextCheck.textContent = sec + " 秒后";
  }

  function renderStatus() {
    var state = P.overall;
    var main = P.endpoints.filter(function (e) { return e.main; })[0] || P.endpoints[0];
    var info = describeOverall(state);

    if (ui.card) {
      ui.card.setAttribute("data-state", state);
      ui.card.setAttribute("aria-busy", state === "probing" || state === "idle" ? "true" : "false");
    }
    if (ui.mini) {
      ui.mini.setAttribute("data-state", state);
      ui.mini.title = "服务器" + info.short + " · 点击查看详情";
    }
    if (ui.miniText) ui.miniText.textContent = info.short;
    if (ui.dockDot) ui.dockDot.setAttribute("data-state", state);

    if (ui.label) ui.label.textContent = info.label;
    if (ui.sub) ui.sub.textContent = info.sub;

    if (ui.rtt) ui.rtt.innerHTML = fmtMetric(main.state === "online" && main.ms != null ? main.ms : null, "ms");
    var okHist = P.history.filter(function (h) { return h.ok && h.ms != null; });
    var avg = okHist.length ? Math.round(okHist.reduce(function (sum, h) { return sum + h.ms; }, 0) / okHist.length) : null;
    if (ui.avg) ui.avg.innerHTML = fmtMetric(avg, "ms");
    var uptime = P.history.length ? Math.round((okHist.length / P.history.length) * 100) : null;
    if (ui.uptime) ui.uptime.innerHTML = fmtMetric(uptime, "%");
    if (ui.count) ui.count.innerHTML = fmtMetric(P.history.length || null, "次");

    if (ui.lastCheck) ui.lastCheck.textContent = P.lastCheck ? formatTime(P.lastCheck) : "--";

    renderChart();
    renderLog();
    updateCountdown();
  }

  function setBusyVisual(busy) {
    if (!ui.probeNow) return;
    ui.probeNow.classList.toggle("is-busy", !!busy);
    ui.probeNow.disabled = !!busy;
    if (ui.probeNowText) ui.probeNowText.textContent = busy ? "检测中…" : "立即检测";
  }

  function scheduleNext() {
    window.clearTimeout(P.timer);
    if (!P.interval) { P.nextAt = 0; updateCountdown(); return; }
    /* 离线时缩短重试间隔，尽快发现恢复 */
    var wait = (P.overall === "offline" && P.interval > 15000) ? 15000 : P.interval;
    P.nextAt = Date.now() + wait;
    P.timer = window.setTimeout(function () { runProbe(false); }, wait);
    updateCountdown();
  }

  function runProbe(manual) {
    if (P.busy) return;
    P.busy = true;

    var mock = root.dataset.mock || "";
    var showProbing = manual || P.overall === "idle" || P.overall === "probing";
    if (showProbing) {
      P.overall = "probing";
      P.endpoints.forEach(function (ep, i) {
        ep.state = "probing";
        ep.ms = null;
        ep.reason = null;
        syncEndpoint(i);
      });
      setBusyVisual(true);
      renderStatus();
    }

    var prevOverall = showProbing ? "probing" : P.overall;
    var resultsPromise;

    if (mock) {
      resultsPromise = new Promise(function (resolve) {
        var baseMs = Math.max(1, parseInt(QUERY.get("ms"), 10) || 128);
        var delay = manual ? 520 : 320;
        window.setTimeout(function () {
          resolve(P.endpoints.map(function (ep, i) {
            if (mock === "offline") return { ok: false, ms: null, reason: i === 0 ? "timeout" : "network" };
            if (mock === "degraded" && i > 0) return { ok: false, ms: null, reason: "timeout" };
            return { ok: true, ms: baseMs + i * (14 + i * 8), reason: null };
          }));
        }, delay);
      });
    } else {
      resultsPromise = Promise.all(P.endpoints.map(function (ep) { return probeOne(ep); }));
    }

    resultsPromise.then(function (results) {
      results.forEach(function (r, i) {
        var ep = P.endpoints[i];
        ep.state = r.ok ? "online" : "offline";
        ep.ms = r.ms;
        ep.reason = r.reason;
        syncEndpoint(i);
      });

      var mainIdx = 0;
      P.endpoints.forEach(function (ep, i) { if (ep.main) mainIdx = i; });
      var mainRes = results[mainIdx];
      var overall;
      if (!mainRes.ok) overall = "offline";
      else if (results.every(function (r) { return r.ok; })) overall = "online";
      else overall = "degraded";

      P.overall = overall;
      P.lastCheck = Date.now();
      P.history.push({ t: P.lastCheck, ms: mainRes.ok ? mainRes.ms : null, ok: mainRes.ok });
      if (P.history.length > probeCfg.historyLimit) P.history = P.history.slice(-probeCfg.historyLimit);
      if (!mock) saveHistory();

      P.busy = false;
      setBusyVisual(false);
      renderStatus();
      if (!mock) scheduleNext();

      /* 状态变化提示 */
      if (manual) {
        if (overall === "online") toast("检测完成：服务器在线 · " + mainRes.ms + " ms", "online");
        else if (overall === "degraded") toast("检测完成：主站可达，但部分服务异常", "degraded");
        else toast("检测完成：无法连通服务器，请检查网络", "offline");
      } else if (prevOverall !== "probing" && prevOverall !== "idle") {
        if (prevOverall !== "offline" && overall === "offline") {
          toast("无法连通 yukie.moe，请检查网络或稍后再试", "offline");
        } else if (prevOverall === "offline" && overall !== "offline") {
          toast("服务器已恢复连通 · " + mainRes.ms + " ms", "online");
        } else if (prevOverall === "online" && overall === "degraded") {
          toast("部分服务响应异常，主站仍可访问", "degraded");
        } else if (prevOverall === "degraded" && overall === "online") {
          toast("所有服务已恢复正常", "online");
        }
      }
    });
  }

  function initProbe() {
    ui.card = $("#statusCard");
    ui.label = $("#statusLabel");
    ui.sub = $("#statusSub");
    ui.rtt = $("#metricRtt");
    ui.avg = $("#metricAvg");
    ui.uptime = $("#metricUptime");
    ui.count = $("#metricCount");
    ui.chart = $("#latencyChart");
    ui.chartHint = $("#chartHint");
    ui.lastCheck = $("#lastCheck");
    ui.nextCheck = $("#nextCheck");
    ui.probeNow = $("#probeNow");
    ui.probeNowText = $("#probeNowText");
    ui.mini = $("#miniStatus");
    ui.miniText = $("#miniStatusText");
    ui.dockDot = $("#dockStatusDot");
    ui.logList = $("#logList");
    ui.logEmpty = $("#logEmpty");
    ui.clearHistory = $("#clearHistory");
    var intervalSelect = $("#intervalSelect");

    buildEndpoints();
    P.history = loadHistory();
    if (P.history.length) P.lastCheck = P.history[P.history.length - 1].t;

    /* 自动刷新间隔：读取配置与本地记忆，重建下拉项 */
    var storedInterval = parseInt(getStore(KEYS.interval), 10);
    if ((probeCfg.intervalOptions || []).indexOf(storedInterval) !== -1) P.interval = storedInterval;
    if (intervalSelect) {
      intervalSelect.innerHTML = "";
      (probeCfg.intervalOptions || [10000, 30000, 60000, 0]).forEach(function (ms) {
        var opt = document.createElement("option");
        opt.value = String(ms);
        opt.textContent = ms ? "每 " + ms / 1000 + " 秒" : "已关闭";
        if (ms === P.interval) opt.selected = true;
        intervalSelect.appendChild(opt);
      });
      intervalSelect.addEventListener("change", function () {
        P.interval = parseInt(intervalSelect.value, 10) || 0;
        setStore(KEYS.interval, String(P.interval));
        if (P.interval) scheduleNext(); else { window.clearTimeout(P.timer); P.nextAt = 0; updateCountdown(); }
        toast(P.interval ? "自动刷新已设为每 " + P.interval / 1000 + " 秒" : "已关闭自动刷新", "idle");
      });
    }

    if (ui.probeNow) ui.probeNow.addEventListener("click", function () { runProbe(true); });
    if (ui.mini) ui.mini.addEventListener("click", function () { scrollToId("status"); });

    if (ui.clearHistory) {
      ui.clearHistory.addEventListener("click", function () {
        if (!P.history.length) { toast("目前没有可清空的记录", "idle"); return; }
        P.history = [];
        saveHistory();
        renderStatus();
        toast("已清空检测记录", "idle");
      });
    }

    /* 每秒刷新倒计时 */
    window.setInterval(updateCountdown, 1000);

    /* 调试 / 预览模式：?mock=online|degraded|offline|probing&ms=128 */
    if (root.dataset.mock === "probing") {
      P.overall = "probing";
      P.endpoints.forEach(function (ep, i) { ep.state = "probing"; syncEndpoint(i); });
      setBusyVisual(true);
      renderStatus();
      return;
    }

    renderStatus();
    runProbe(false);

    /* 网络状态变化：立即重测并提示 */
    window.addEventListener("offline", function () {
      toast("网络连接已断开", "offline");
      if (!P.busy) runProbe(false);
    });
    window.addEventListener("online", function () {
      toast("网络已恢复，正在重新检测…", "idle");
      if (!P.busy) runProbe(false);
    });

    /* 回到前台且已超过刷新间隔时补测 */
    document.addEventListener("visibilitychange", function () {
      if (document.hidden || P.busy || !P.interval || !P.lastCheck) return;
      if (Date.now() - P.lastCheck >= P.interval) runProbe(false);
    });
  }

  /* ---------- 7. 导航高亮 / 回到顶部 / 入场动效 ---------- */
  function initNav() {
    var links = $$("[data-nav]");
    var ids = ["status", "probes", "log", "about"];
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var activeId = "status";

    function setActive(id) {
      if (id === activeId) return;
      activeId = id;
      links.forEach(function (a) {
        if (a.getAttribute("data-nav") === id) a.classList.add("is-active");
        else a.classList.remove("is-active");
      });
    }

    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        var visible = entries.filter(function (en) { return en.isIntersecting; });
        if (!visible.length) return;
        visible.sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
        setActive(visible[0].target.id);
      }, { rootMargin: "-36% 0px -56% 0px", threshold: 0 });
      sections.forEach(function (sec) { spy.observe(sec); });
    }

    var toTop = $("#toTop");
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        var y = window.pageYOffset || document.documentElement.scrollTop || 0;
        if (toTop) toTop.classList.toggle("is-visible", y > 520);
        var doc = document.documentElement;
        if (y + window.innerHeight >= (doc.scrollHeight || 0) - 12 && sections.length) {
          setActive(sections[sections.length - 1].id);
        }
      });
    }, { passive: true });

    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      });
    }

    /* 入场动效 */
    var revealEls = $$(".reveal");
    if ("IntersectionObserver" in window && !reduceMotion) {
      var ro = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            obs.unobserve(en.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
      revealEls.forEach(function (el, i) {
        el.style.setProperty("--d", (i % 3) * 70 + "ms");
        ro.observe(el);
      });
    } else {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---------- 启动 ---------- */
  function main() {
    initSkins();
    fxApi = initFx();

    var fxToggle = $("#fxToggle");
    function syncFxToggle() {
      if (!fxToggle) return;
      var on = !!(fxApi && fxApi.isOn());
      fxToggle.textContent = "粒子特效：" + (on ? "开" : "关");
      fxToggle.setAttribute("aria-pressed", on ? "true" : "false");
    }
    if (fxToggle) {
      fxToggle.addEventListener("click", function () {
        if (!fxApi) return;
        fxApi.toggle();
        syncFxToggle();
      });
      syncFxToggle();
    }

    renderAbout();
    initNav();
    tiltApi = initTilt();
    initProbe();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", main);
  } else {
    main();
  }
})();
