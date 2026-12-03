/* ==========================================================================
   app.js — 全站行为，保持极少量
   原则：没有这段 JS，页面也要能读、能点、能复制。
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 实时计时：开服天数 + 页脚运行时长 ---------- */

  var sinceAttr = document.body.getAttribute("data-since");
  var sinceDate = sinceAttr ? new Date(sinceAttr + "T00:00:00+08:00") : null;
  var daysEl = document.querySelector("[data-days]");
  var uptimeEl = document.querySelector("[data-uptime]");

  function tick() {
    if (!sinceDate) return;

    var elapsed = Date.now() - sinceDate.getTime();
    if (elapsed < 0) elapsed = 0;

    var days = Math.floor(elapsed / 86400000);

    if (daysEl) {
      daysEl.textContent = days.toLocaleString("zh-CN");
    }

    if (uptimeEl) {
      var rest = Math.floor(elapsed / 1000) - days * 86400;
      var hours = Math.floor(rest / 3600);
      rest -= hours * 3600;
      var minutes = Math.floor(rest / 60);
      var seconds = rest - minutes * 60;

      /* 数字和单位之间用不换行空格，免得在窄屏上被拆到两行 */
      uptimeEl.textContent =
        days.toLocaleString("zh-CN") + "\u00A0天 " +
        hours + "\u00A0小时 " +
        minutes + "\u00A0分钟 " +
        seconds + "\u00A0秒";
    }
  }

  tick();
  window.setInterval(tick, 1000);

  /* ---------- 导航：顶部整条展开，滚动后收成浮空胶囊 ---------- */

  var stuck = false;
  var ticking = false;
  var heroSection = document.querySelector(".hero--video");
  var navBar = document.querySelector(".nav");

  function syncNav() {
    var next = window.scrollY > 16;
    if (next !== stuck) {
      stuck = next;
      document.documentElement.classList.toggle("is-stuck", next);
    }

    /* 浮条还压在首屏视频上时也保持深色，滚过首屏再交还给主题 */
    if (heroSection && navBar) {
      var overHero = heroSection.getBoundingClientRect().bottom > navBar.getBoundingClientRect().bottom;
      root.classList.toggle("is-over-hero", overHero);
    }

    ticking = false;
  }

  function requestNavSync() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(syncNav);
  }

  window.addEventListener("scroll", requestNavSync, { passive: true });
  window.addEventListener("resize", requestNavSync);
  window.addEventListener("pageshow", requestNavSync);
  syncNav();

  /* ---------- 首屏 B 站背景：外链播放器不提供 loop，播到结尾前重载一次续上 ---------- */

  var heroVideo = document.querySelector("[data-hero-video]");
  if (heroVideo && heroSection) {
    var heroToggle = document.querySelector("[data-video-toggle]");
    var videoBase = heroVideo.getAttribute("src");
    var videoLoopAfter = (parseFloat(heroVideo.getAttribute("data-loop-after")) || 65) * 1000;
    var videoOn = true;
    var videoTimer = null;
    var videoHideTimer = null;
    var videoRun = 0;

    function restartVideo() {
      videoRun += 1;
      /* 换一个播放器不认识的查询参数，强制重新加载并从 0 秒开始 */
      heroVideo.src = videoBase + "&_r=" + videoRun + "-" + Date.now();
      /* 不依赖 iframe 的 load 事件：先排下一次循环，切换关闭/播放后也能续上 */
      queueVideoLoop();
    }

    function queueVideoLoop() {
      window.clearTimeout(videoTimer);
      if (!videoOn) return;
      videoTimer = window.setTimeout(function () {
        if (!videoOn) return;
        if (document.hidden) {
          queueVideoLoop();
          return;
        }
        restartVideo();
      }, videoLoopAfter);
    }

    heroVideo.addEventListener("load", function () {
      if (videoOn) queueVideoLoop();
    });

    if (heroToggle) {
      heroToggle.addEventListener("click", function () {
        if (videoOn) {
          videoOn = false;
          window.clearTimeout(videoTimer);
          window.clearTimeout(videoHideTimer);
          heroSection.classList.add("is-video-off");
          heroToggle.textContent = "播放视频";

          /* 视频淡出 1s 后卸载播放器，再把首屏配色交还给主题 */
          videoHideTimer = window.setTimeout(function () {
            heroSection.classList.remove("is-video-on");
            heroVideo.src = "about:blank";
          }, 1000);
        } else {
          videoOn = true;
          window.clearTimeout(videoHideTimer);
          heroSection.classList.remove("is-video-off");
          heroSection.classList.add("is-video-on");
          heroToggle.textContent = "关闭视频";
          restartVideo();
        }
      });
    }

    queueVideoLoop();

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && videoOn) queueVideoLoop();
    });
  }

  /* ---------- 配色：跟随系统 / 浅色 / 深色 ---------- */

  var THEME_KEY = "comet-theme";
  var themeBtn = document.querySelector("[data-theme-btn]");
  var themeMenu = document.getElementById("theme-menu");
  var themeSets = document.querySelectorAll("[data-theme-set]");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function themePref() {
    return root.getAttribute("data-theme-pref") || "system";
  }

  function syncThemeMeta() {
    var pref = themePref();
    var resolved = pref === "system" ? (darkQuery.matches ? "dark" : "light") : pref;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "dark" ? "#0e1014" : "#fafafa");
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        pref === "system" ? "配色：跟随系统（当前" + (resolved === "dark" ? "深色" : "浅色") + "）"
                          : "配色：" + (resolved === "dark" ? "深色" : "浅色")
      );
    }
  }

  function setTheme(pref) {
    if (pref === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", pref);
    root.setAttribute("data-theme-pref", pref);
    try {
      localStorage.setItem(THEME_KEY, pref);
    } catch (e) {}
    themeSets.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === pref));
    });
    syncThemeMeta();
  }

  themeSets.forEach(function (b) {
    b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === themePref()));
    b.addEventListener("click", function () {
      setTheme(b.getAttribute("data-theme-set"));
      closeThemeMenu();
    });
  });

  syncThemeMeta();
  if (darkQuery.addEventListener) darkQuery.addEventListener("change", syncThemeMeta);

  function closeThemeMenu() {
    if (!themeMenu || themeMenu.hidden) return;
    themeMenu.hidden = true;
    themeBtn.setAttribute("aria-expanded", "false");
  }

  if (themeBtn && themeMenu) {
    themeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !themeMenu.hidden;
      themeMenu.hidden = open;
      themeBtn.setAttribute("aria-expanded", String(!open));
    });

    document.addEventListener("click", function (e) {
      if (themeMenu.hidden) return;
      if (themeMenu.contains(e.target) || themeBtn.contains(e.target)) return;
      closeThemeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || themeMenu.hidden) return;
      closeThemeMenu();
      themeBtn.focus();
    });
  }

  /* ---------- 复制地址 ---------- */
  var toast = document.querySelector("[data-toast]");
  var toastTimer = null;

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-on");
    }, 1800);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy") ? resolve() : reject();
      } catch (e) {
        reject(e);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    copyText(btn.getAttribute("data-copy")).then(
      function () {
        showToast("已复制");
      },
      function () {
        showToast("复制失败，请手动选中");
      }
    );
  });

  /* ---------- 移动端菜单 ---------- */

  var toggle = document.querySelector(".nav-toggle");
  var sheet = document.getElementById("nav-sheet");

  if (toggle && sheet) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      sheet.hidden = open;
      toggle.textContent = open ? "菜单" : "关闭";
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sheet.hidden) {
        sheet.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "菜单";
        toggle.focus();
      }
    });

    /* 从菜单点走之后，回来时不该还停在一个展开的面板 */
    window.addEventListener("pageshow", function () {
      sheet.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "菜单";
    });
  }

  /* ---------- 页面切换：原生过渡优先，其余浏览器淡出淡入 ---------- */

  /* Chrome 126+ / Safari 18.2+ 支持 @view-transition（开关在 head 里内联），
     跳转由浏览器拍快照做交叉淡入，这里不用插手，只把首屏入场让给过渡；
     Firefox 和 file:// 预览没有这套东西，走下面的 JS 版本。 */
  var nativeNavTransition = "onpagereveal" in window && location.protocol !== "file:";

  if (!nativeNavTransition && !reduceMotion) {
    var NAV_FADE_KEY = "comet-nav-fade";
    var isLeaving = false;

    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      var link = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!link || isLeaving) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;

      var url;
      try {
        url = new URL(link.href, location.href);
      } catch (err) {
        return;
      }

      /* 外链、mailto、同页锚点都交给浏览器默认行为，不做过渡 */
      if (url.protocol !== location.protocol) return;
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;

      e.preventDefault();
      isLeaving = true;
      try {
        sessionStorage.setItem(NAV_FADE_KEY, "1");
      } catch (err) {}
      root.classList.add("is-page-leaving");
      window.setTimeout(function () {
        location.href = url.href;
      }, 170);
    });

    /* 从 bfcache 回来时复位，否则停在淡出后的空白页 */
    window.addEventListener("pageshow", function () {
      if (!isLeaving) return;
      isLeaving = false;
      root.classList.remove("is-page-leaving");
    });
  }

  /* ---------- 首屏入场：只做一次，动效可关 ---------- */

  /* 跨文档过渡已经给了整页的入场，首屏再单独升一次会打架：head 里的
     pagereveal 会挂 .is-vt（事件比这段脚本早，类一定已经在了）。 */
  if (!reduceMotion && !root.classList.contains("is-vt")) {
    var hero = document.querySelector(".hero-copy");
    if (hero) {
      hero.animate(
        [
          { opacity: 0, transform: "translateY(14px)" },
          { opacity: 1, transform: "none" }
        ],
        { duration: 520, easing: "cubic-bezier(.23,1,.32,1)", fill: "both" }
      );
    }
  }

  /* ---------- 实时状态：接口没就位之前，不要假装有数据 ---------- */

  var statusEl = document.querySelector("[data-live]");
  if (statusEl) {
    /* 预留：
       fetch("/api/status").then(r => r.json()).then(d => {
         statusEl.textContent = d.online + " / " + d.max;
       }).catch(() => { statusEl.textContent = "—"; });
       主站是纯静态托管，真实状态需要另起一个只读接口，
       见 _research/content-inventory.md 里 mcbe.mccomet.top:34004 与
       z9e.52mc.pro:34004 两处不一致的记录。 */
    statusEl.textContent = "—";
  }
})();
