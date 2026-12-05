/**
 * 时间线页：入场上浮 + 大事件图片轮播。
 *
 * 两条原则：
 * 1. 入场动画只对「加载时还在首屏之外」的元素生效，否则首屏会先显示再跳成透明；
 * 2. 轮播只在元素可见时跑，离开视口 / 切到后台 / 鼠标悬停都停，页面上同时只有一两个定时器。
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var supportsIO = "IntersectionObserver" in window;

  /* ---------- 星空：每次刷新随机布点，逐颗随机闪烁 ---------- */

  var starBox = document.querySelector("[data-stars]");
  var timelineRoot = document.querySelector("[data-timeline]");

  if (starBox && timelineRoot) {
    var starCanvas = document.createElement("canvas");
    starCanvas.className = "tl-stars-canvas";
    starCanvas.setAttribute("aria-hidden", "true");
    var starContext = starCanvas.getContext("2d");

    if (starContext) {
      starBox.appendChild(starCanvas);
      starBox.classList.add("is-live");

      var starDpr = Math.min(window.devicePixelRatio || 1, 2);
      var starWidth = 0;
      var starHeight = 0;
      var timelineTop = 0;
      var timelineHeight = 0;
      var starField = [];
      var starFrame = 0;
      var starLast = 0;
      var starResizeTimer = 0;

      function starRandom(min, max) {
        return min + Math.random() * (max - min);
      }

      function makeStar(yMin, yMax) {
        var kind = Math.random();
        return {
          x: Math.random() * starWidth,
          y: yMin + Math.random() * (yMax - yMin),
          r: kind > 0.9 ? starRandom(1.25, 2) : starRandom(0.55, 1.2),
          base: starRandom(0.4, 1),
          speed: starRandom(0.24, 1.35),
          phase: starRandom(0, Math.PI * 2),
          color: kind < 0.7 ? "255,255,255" : kind < 0.9 ? "205,222,255" : "255,242,214",
          glow: kind > 0.9
        };
      }

      function buildStars() {
        var rect = timelineRoot.getBoundingClientRect();
        timelineTop = rect.top + (window.scrollY || window.pageYOffset || 0);
        timelineHeight = Math.max(timelineRoot.offsetHeight, rect.height);
        starWidth = window.innerWidth;
        starHeight = window.innerHeight;

        starCanvas.width = Math.round(starWidth * starDpr);
        starCanvas.height = Math.round(starHeight * starDpr);
        starCanvas.style.width = starWidth + "px";
        starCanvas.style.height = starHeight + "px";
        starContext.setTransform(starDpr, 0, 0, starDpr, 0, 0);

        /* 约每 13000 平方像素一颗；上下限防止手机过密、超长页面过多 */
        var count = Math.round((timelineHeight * starWidth) / 13000);
        count = Math.min(2400, Math.max(560, count));

        starField = [];
        for (var i = 0; i < count; i++) {
          starField.push(makeStar(0, timelineHeight));
        }
      }

      /* 图片陆续加载会把时间线撑高；只给新增的那段补星星，不重排已有的 */
      function extendStars() {
        if (window.innerWidth !== starWidth) return;
        var current = timelineRoot.offsetHeight;
        if (current <= timelineHeight + 120) return;

        var extra = Math.round(((current - timelineHeight) * starWidth) / 16000);
        for (var i = 0; i < extra; i++) {
          starField.push(makeStar(timelineHeight, current));
        }
        timelineHeight = current;
        if (reduceMotion) paintStars(0);
      }

      function paintStars(time) {
        if (!starWidth || !starHeight) return;

        starContext.clearRect(0, 0, starWidth, starHeight);
        var offset = timelineTop - (window.scrollY || window.pageYOffset || 0);

        for (var i = 0; i < starField.length; i++) {
          var star = starField[i];
          var y = offset + star.y;
          if (y < -6 || y > starHeight + 6) continue;

          var twinkle = reduceMotion ? 0.8 : 0.5 + 0.5 * Math.sin(time * star.speed + star.phase);
          var alpha = star.base * (0.55 + 0.45 * twinkle);

          if (star.glow) {
            starContext.beginPath();
            starContext.arc(star.x, y, star.r * 3.4, 0, Math.PI * 2);
            starContext.fillStyle = "rgba(" + star.color + "," + (alpha * 0.12).toFixed(3) + ")";
            starContext.fill();
          }

          starContext.beginPath();
          starContext.arc(star.x, y, star.r, 0, Math.PI * 2);
          starContext.fillStyle = "rgba(" + star.color + "," + alpha.toFixed(3) + ")";
          starContext.fill();
        }
      }

      function starLoop(now) {
        starFrame = 0;
        /* 慢闪烁不需要 60fps，压到约 30fps，长页面滚动时省一点电 */
        if (now - starLast > 32) {
          starLast = now;
          paintStars(now / 1000);
        }
        if (!reduceMotion && !document.hidden) {
          starFrame = window.requestAnimationFrame(starLoop);
        }
      }

      function paintOnce() {
        if (starFrame) return;
        starFrame = window.requestAnimationFrame(function (now) {
          starFrame = 0;
          paintStars(now / 1000);
        });
      }

      buildStars();
      paintStars(0);

      if (!reduceMotion) {
        starFrame = window.requestAnimationFrame(starLoop);
      }

      window.addEventListener("resize", function () {
        window.clearTimeout(starResizeTimer);
        starResizeTimer = window.setTimeout(function () {
          buildStars();
          paintStars(0);
        }, 180);
      });

      if ("ResizeObserver" in window) {
        new ResizeObserver(extendStars).observe(timelineRoot);
      }

      /* 减少动态效果时不做逐帧循环，但仍要随滚动重绘 */
      if (reduceMotion) {
        window.addEventListener("scroll", paintOnce, { passive: true });
      }

      document.addEventListener("visibilitychange", function () {
        if (reduceMotion) return;
        if (document.hidden) {
          if (starFrame) {
            window.cancelAnimationFrame(starFrame);
            starFrame = 0;
          }
          return;
        }
        if (!starFrame) {
          starFrame = window.requestAnimationFrame(starLoop);
        }
      });
    }
  }

  /* ---------- 入场 ---------- */

  if (!reduceMotion && supportsIO) {
    var revealEls = Array.prototype.slice.call(document.querySelectorAll(".tl-reveal"));

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry, order) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          el.style.transitionDelay = Math.min(order * 70, 210) + "ms";
          el.classList.add("is-in");
          revealObserver.unobserve(el);
          el.addEventListener("transitionend", function () {
            el.style.transitionDelay = "";
          }, { once: true });
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    var viewportH = window.innerHeight || 0;
    revealEls.forEach(function (el) {
      // 已在首屏的不管，避免「闪一下再上浮」
      if (el.getBoundingClientRect().top < viewportH * 0.92) return;
      el.classList.add("is-hidden");
      revealObserver.observe(el);
    });
  }

  /* ---------- 大事件图片轮播 ---------- */

  var SLIDE_MS = 2500;

  Array.prototype.forEach.call(document.querySelectorAll("[data-carousel]"), function (box) {
    var slides = box.querySelectorAll(".tl-slide");
    if (slides.length < 2) return;

    var index = 0;
    var timer = null;
    var visible = false;
    var resumeHover = false;

    /* 所有幻灯片都绝对定位叠在同一个框里，浏览器会认为它们「都在视口内」，
       于是几十张长截图会同时下载，当前这张反而排在队尾。
       这里把除第一张以外的 src 收进 data-src，只在轮到它（或前后一张）时才真正下载。 */
    function promote(i) {
      var slide = slides[i];
      if (!slide) return;
      var img = slide.querySelector("img[data-src]");
      if (!img) return;
      img.src = img.getAttribute("data-src");
      img.removeAttribute("data-src");
    }

    for (var s = 1; s < slides.length; s++) {
      var lazyImg = slides[s].querySelector("img");
      if (lazyImg && lazyImg.getAttribute("src")) {
        lazyImg.setAttribute("data-src", lazyImg.getAttribute("src"));
        lazyImg.removeAttribute("src");
      }
    }

    /* 指示器：一行圆点 + 「3 / 17」。点圆点直接跳到那一张。
       图多到一排点会撑破相框时（超过 DOTS_MAX），不再画点，
       改画一条固定宽度的进度条 + 「12 / 47」：宽度只跟容器走，
       跟图片数量无关，几张图都不会溢出相框；点进度条按比例跳转。 */
    var DOTS_MAX = 20;
    var trackMode = slides.length > DOTS_MAX;

    var dots = document.createElement("div");
    dots.className =
      "tl-dots" +
      (slides.length > 10 ? " is-many" : "") +
      (trackMode ? " is-track" : "");

    var dotList = [];
    var trackFill = null;

    if (trackMode) {
      /* 语义上可操作的是那条色条，不是整颗胶囊：胶囊里还有内边距和「12 / 47」，
         把 slider 角色和环境挂在色条上，点哪儿算哪儿才不会串位。 */
      dots.setAttribute("role", "group");
      dots.setAttribute("aria-label", "图片进度");

      var track = document.createElement("span");
      track.className = "tl-track";
      track.setAttribute("role", "slider");
      track.setAttribute("tabindex", "0");
      track.setAttribute("aria-label", "图片进度条，点击或按方向键跳转");
      track.setAttribute("aria-valuemin", "1");
      track.setAttribute("aria-valuemax", String(slides.length));
      trackFill = document.createElement("span");
      trackFill.className = "tl-track-fill";
      track.appendChild(trackFill);
      dots.appendChild(track);

      /* 点击位置按「色条本身」换算，不能按整个胶囊算：
         胶囊里还有内边距和「12 / 47」那串字，按胶囊算的话
         点到色条最右端也只到八成，要戳到胶囊边缘才会跳到末张。
         用 offsetX 是为了躲开相框的 3D 旋转——getBoundingClientRect
         拿到的是旋转后的大盒子，悬停扶正的那 0.4 秒里会算歪。
         色条里的填充设了 pointer-events: none，target 始终是色条本身。 */
      track.addEventListener("click", function (event) {
        var width = track.clientWidth || 1;
        var x = event.offsetX;
        if (typeof x !== "number" || isNaN(x) || x < 0) {
          var rect = track.getBoundingClientRect();
          x = event.clientX - rect.left;
        }
        var ratio = Math.min(1, Math.max(0, x / width));
        /* 第 k 段（1/n 宽）对应第 k 张，和填充条的刻度一致 */
        show(Math.min(slides.length - 1, Math.floor(ratio * slides.length)));
        if (timer) {
          stop();
          start();
        }
      });

      track.addEventListener("keydown", function (event) {
        var key = event.key;
        if (key === "ArrowRight") show((index + 1) % slides.length);
        else if (key === "ArrowLeft") show((index - 1 + slides.length) % slides.length);
        else if (key === "Home") show(0);
        else if (key === "End") show(slides.length - 1);
        else return;
        event.preventDefault();
        if (timer) {
          stop();
          start();
        }
      });
    } else {
      dots.setAttribute("role", "group");
      dots.setAttribute("aria-label", "选择这张图中的图片");
      for (var d = 0; d < slides.length; d++) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "tl-dot";
        dot.setAttribute("aria-label", "第 " + (d + 1) + " 张，共 " + slides.length + " 张");
        dot.addEventListener("click", makeJump(d));
        dots.appendChild(dot);
        dotList.push(dot);
      }
    }

    var counter = document.createElement("span");
    counter.className = "tl-dot-count";
    counter.setAttribute("aria-hidden", "true");
    dots.appendChild(counter);

    box.appendChild(dots);

    function makeJump(target) {
      return function () {
        show(target);
        /* 只有计时器本来就在跑才重新计时；悬停暂停时别偷偷重启 */
        if (timer) {
          stop();
          start();
        }
      };
    }

    function show(next) {
      slides[index].classList.remove("is-on");
      if (dotList[index]) {
        dotList[index].classList.remove("is-on");
        dotList[index].removeAttribute("aria-current");
      }

      index = next;
      slides[index].classList.add("is-on");
      if (dotList[index]) {
        dotList[index].classList.add("is-on");
        dotList[index].setAttribute("aria-current", "true");
      }
      counter.textContent = index + 1 + " / " + slides.length;

      /* 进度条模式下，填充比例就是「看到第几张」，与总数无关 */
      if (trackFill) {
        trackFill.style.width = ((index + 1) / slides.length) * 100 + "%";
        track.setAttribute("aria-valuenow", String(index + 1));
      }

      /* 当前这张和下一张提前下载，翻页时不会空白 */
      promote(index);
      promote((index + 1) % slides.length);
    }

    function advance() {
      show((index + 1) % slides.length);
    }

    show(0);

    function start() {
      if (timer || reduceMotion || document.hidden) return;
      if (document.documentElement.classList.contains("tl-viewer-open")) return;
      timer = window.setInterval(advance, SLIDE_MS);
    }

    function stop() {
      if (!timer) return;
      window.clearInterval(timer);
      timer = null;
    }

    /* 关闭查看器时指针通常还停在图上，浏览器不会再发 mouseleave。
       这里先重启定时器，并把「悬停暂停」延后到指针真正离开这张图之后，
       否则一张看不见的 mouseenter 会把刚重启的轮播又停掉。 */
    document.addEventListener("tl-viewer-closed", function () {
      if (box === viewerSourceBox) resumeHover = true;
      if (visible) start();
    });

    box.addEventListener("mouseenter", function () {
      if (resumeHover) return;
      stop();
    });
    box.addEventListener("mouseleave", function () {
      resumeHover = false;
      if (visible) start();
    });

    if (supportsIO) {
      new IntersectionObserver(
        function (entries) {
          visible = entries[0].isIntersecting;
          if (visible) start();
          else stop();
        },
        { threshold: 0.25 }
      ).observe(box);
    } else {
      visible = true;
      start();
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (visible) start();
    });
  });

  /* ---------- 相框比例：按图自动选框形 ----------
     手写图片时不用管框是横是竖：读第一张图的宽高比自动选框形。
     横图维持 16:9，竖图最窄收到 3:4 —— 再往长里放，相框会比浏览器窗口还高，
     一屏看不全，长截图只能靠点开查看器去看。所以比例下限锁在 3:4。
     想锁定形状就在 <figure> 上写 data-fit="wide|square|portrait"。 */
  var FIT_PRESETS = { wide: 16 / 9, square: 1, portrait: 3 / 4 };
  var FIT_MIN = 3 / 4;
  var FIT_MAX = 16 / 9;

  Array.prototype.forEach.call(document.querySelectorAll("[data-carousel]"), function (box) {
    var feature = box.closest(".tl-feature");
    var preset = feature && feature.getAttribute("data-fit");

    if (preset && FIT_PRESETS[preset]) {
      box.style.aspectRatio = String(FIT_PRESETS[preset]);
      if (FIT_PRESETS[preset] < 1.05) feature.setAttribute("data-shape", "portrait");
      return;
    }

    var img = box.querySelector(".tl-slide img");
    if (!img) return;

    function applyFit() {
      if (!img.naturalWidth || !img.naturalHeight) return;
      var raw = img.naturalWidth / img.naturalHeight;
      var ratio = Math.min(FIT_MAX, Math.max(FIT_MIN, raw));
      box.style.aspectRatio = String(ratio);
      /* 被钳住就说明图和框对不上（超宽或超长），这时整张显示比裁掉好 */
      if (ratio !== raw) box.setAttribute("data-clamped", "1");
      /* 竖过来的相框单独占一行，别把说明文字挤成一条 */
      if (feature && ratio < 1.05) feature.setAttribute("data-shape", "portrait");
    }

    if (img.complete && img.naturalWidth) applyFit();
    else img.addEventListener("load", applyFit, { once: true });
  });

  /* ---------- 图片查看器 ----------
     旧站用的是 Viewer.js（100 KB）。这里自己写一个够用的小号版本：
     点击缩略图或大图打开，← → 翻页，Esc / 点背景 / 点关闭退出。

     缩放：基准 1 倍 = 图片在窗口里铺开的样子；滚轮、双指捏合、双击都在落点上
     放大，最多 5 倍，放大后拖拽平移，范围夹在图片边缘。切图、关闭都回到 1 倍。 */

  var viewer = null;
  var viewerImg = null;
  var viewerItems = [];
  var viewerIndex = 0;
  var viewerLastFocus = null;
  var viewerSourceBox = null;

  function collectViewerItems() {
    var chapters = Array.prototype.slice.call(document.querySelectorAll(".tl-chapter"));
    viewerItems = [];

    Array.prototype.forEach.call(
      document.querySelectorAll(".tl-photo, .tl-slide"),
      function (node) {
        var img = node.querySelector("img");
        if (!img) return;
        var src =
          node.getAttribute("href") ||
          img.getAttribute("src") ||
          img.getAttribute("data-src");
        if (!src) return;

        var chapter = node.closest(".tl-chapter");
        var chapterIndex = chapters.indexOf(chapter);
        var title = chapter ? chapter.querySelector(".tl-chapter-title") : null;

        /* 大事件图框本身是一叠图：把这一叠记下来，查看器里就能给一条组内导航。
           普通缩略图没有这一叠，slides 是 null。 */
        var feature = node.closest(".tl-feature");
        var box = feature ? feature.querySelector("[data-carousel]") : null;
        var slides = box
          ? Array.prototype.slice.call(box.querySelectorAll(".tl-slide"))
          : [];

        viewerItems.push({
          src: src,
          alt: img.getAttribute("alt") || "",
          node: node,
          chapterNo: chapterIndex >= 0 ? chapterIndex + 1 : 0,
          chapter: title ? title.textContent.trim() : "",
          date: sourceDate(node, feature),
          slides: slides.length > 1 ? slides : null,
          slide: slides.indexOf(node)
        });
      }
    );
  }

  /* 这张图是哪天的：大事件图框读它自己的标题（2023年8月），
     普通条目读它上面那条日期标签（2022年2月16日）。都读不到就留空。 */
  function sourceDate(node, feature) {
    if (feature) {
      var title = feature.querySelector(".tl-feature-title");
      if (title) return title.textContent.replace(/\s+/g, " ").trim();
    }
    var item = node.closest(".tl-item");
    var flag = item ? item.querySelector(".tl-flag") : null;
    return flag ? flag.textContent.trim() : "";
  }

  function indexOfNode(node) {
    for (var i = 0; i < viewerItems.length; i++) {
      if (viewerItems[i].node === node) return i;
    }
    return -1;
  }

  function buildViewer() {
    var el = document.createElement("div");
    el.className = "tl-viewer";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "图片查看器");
    el.innerHTML =
      '<button type="button" class="tl-viewer-close" aria-label="关闭">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button type="button" class="tl-viewer-nav tl-viewer-prev" aria-label="上一张">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<button type="button" class="tl-viewer-nav tl-viewer-next" aria-label="下一张">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<figure class="tl-viewer-stage"><img alt="" decoding="async" draggable="false">' +
      '<figcaption class="tl-viewer-cap"></figcaption></figure>' +
      /* 出处：哪一章、哪一天。只做提示，不吃点击 */
      '<p class="tl-viewer-source" hidden>' +
      '<span class="tl-viewer-source-chapter"></span>' +
      '<span class="tl-viewer-source-date"></span>' +
      "</p>" +
      /* 出处是大事件图框时，再给一条组内导航（圆点 + 3 / 7） */
      '<div class="tl-viewer-dots" role="group" aria-label="这组图片" hidden></div>' +
      '<p class="tl-viewer-count"></p>' +
      '<div class="tl-viewer-zoom" role="group" aria-label="缩放">' +
      '<button type="button" class="tl-viewer-zoom-out" aria-label="缩小">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>' +
      '<button type="button" class="tl-viewer-zoom-reset" aria-label="重置缩放">100%</button>' +
      '<button type="button" class="tl-viewer-zoom-in" aria-label="放大">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' +
      "</div>";
    document.body.appendChild(el);
    viewerImg = el.querySelector(".tl-viewer-stage img");
    return el;
  }

  function renderViewer() {
    var item = viewerItems[viewerIndex];
    if (!item) return;

    var img = viewer.querySelector(".tl-viewer-stage img");
    var cap = viewer.querySelector(".tl-viewer-cap");
    var count = viewer.querySelector(".tl-viewer-count");
    var prev = viewer.querySelector(".tl-viewer-prev");
    var next = viewer.querySelector(".tl-viewer-next");

    img.src = item.src;
    img.alt = item.alt;
    cap.textContent = item.alt;
    cap.hidden = !item.alt;
    count.textContent = viewerIndex + 1 + " / " + viewerItems.length;

    /* 只有一张时不显示翻页键 */
    prev.hidden = next.hidden = viewerItems.length < 2;

    /* 换了图就从「整张铺开」重新开始，别把上一张的缩放带过来 */
    resetZoom();

    renderSource(item);
    renderGroup(item);

    /* 顺手把前后两张预取进缓存：翻页按钮和横划都要立刻出图，
       否则「方向对了、图还在下」会比没有动画更难受 */
    preloadNeighbours();
  }

  /* 左上角的出处：第 8 章 · 走向正轨　2022年5月29日 */
  function renderSource(item) {
    var box = viewer.querySelector(".tl-viewer-source");
    var chapterEl = viewer.querySelector(".tl-viewer-source-chapter");
    var dateEl = viewer.querySelector(".tl-viewer-source-date");

    chapterEl.textContent = item.chapter
      ? (item.chapterNo ? "第 " + item.chapterNo + " 章 · " : "") + item.chapter
      : item.chapterNo
        ? "第 " + item.chapterNo + " 章"
        : "";
    dateEl.textContent = item.date;

    box.hidden = !chapterEl.textContent && !dateEl.textContent;
  }

  /* 大事件图框的那一叠图：圆点按张数生成，点一下直接跳过去 */
  function renderGroup(item) {
    var box = viewer.querySelector(".tl-viewer-dots");

    /* 先清空再藏：留着按钮会让 Tab 摸到看不见的焦点 */
    box.innerHTML = "";
    if (!item.slides || item.slide < 0) {
      box.hidden = true;
      return;
    }

    var total = item.slides.length;
    box.classList.toggle("is-many", total > 10);

    for (var i = 0; i < total; i++) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "tl-viewer-dot";
      dot.setAttribute("aria-label", "这组第 " + (i + 1) + " 张，共 " + total + " 张");
      if (i === item.slide) {
        dot.classList.add("is-on");
        dot.setAttribute("aria-current", "true");
      }
      dot.addEventListener("click", makeGroupJump(item.slides[i]));
      box.appendChild(dot);
    }

    var count = document.createElement("span");
    count.className = "tl-viewer-dot-count";
    count.setAttribute("aria-hidden", "true");
    count.textContent = item.slide + 1 + " / " + total;
    box.appendChild(count);

    box.hidden = false;
  }

  function makeGroupJump(slideNode) {
    return function () {
      var index = indexOfNode(slideNode);
      if (index >= 0) showViewerItem(index);
    };
  }

  function showViewerItem(index) {
    if (index < 0 || index >= viewerItems.length || index === viewerIndex) return;
    viewerIndex = index;
    renderViewer();
  }

  var viewerPreload = {};

  function preloadNeighbours() {
    var total = viewerItems.length;
    if (total < 3) return;

    var steps = [1, -1];
    for (var i = 0; i < steps.length; i++) {
      var item = viewerItems[(viewerIndex + steps[i] + total) % total];
      if (!item || viewerPreload[item.src]) continue;

      var pre = new Image();
      pre.decoding = "async";
      pre.src = item.src;
      viewerPreload[item.src] = pre;
    }
  }

  /* ---------- 缩放与手势 ----------
     坐标一律用屏幕坐标，位移量直接写进 transform 的 translate3d；
     缩放围绕 transform-origin（图片中心）进行，所以「点住哪块放大哪块」要先把
     落点减到中心坐标系里，见 zoomTo()。 */

  var ZOOM_MAX = 5;
  var ZOOM_BUTTON_STEP = 1.6;
  var ZOOM_DOUBLE_TAP = 2.5;
  var zoom = 1;
  var panX = 0;
  var panY = 0;
  var zoomPoints = [];
  var zoomDrag = null;
  var zoomPinch = null;
  var zoomWheelTimer = 0;
  var zoomLastTap = { time: 0, x: 0, y: 0 };
  var zoomDragEnd = 0;

  /* 1 倍时的中心与尺寸：getBoundingClientRect 拿到的已经被 transform 改过，
     所以要把当前的位移减回去。 */
  function zoomFrame() {
    var rect = viewerImg.getBoundingClientRect();
    return {
      width: rect.width / zoom,
      height: rect.height / zoom,
      centerX: rect.left + rect.width / 2 - panX,
      centerY: rect.top + rect.height / 2 - panY
    };
  }

  /* 图片比窗口大才允许拖；比窗口小就老老实实居中，拖出去会露出底下的夜空 */
  function clampPan(width, height) {
    var limitX = Math.max(0, (width - viewer.clientWidth) / 2);
    var limitY = Math.max(0, (height - viewer.clientHeight) / 2);
    panX = Math.min(limitX, Math.max(-limitX, panX));
    panY = Math.min(limitY, Math.max(-limitY, panY));
  }

  function paintZoom() {
    if (zoom > 1 || panX || panY) {
      viewerImg.style.transform =
        "translate3d(" +
        panX.toFixed(2) +
        "px," +
        panY.toFixed(2) +
        "px,0) scale(" +
        zoom.toFixed(3) +
        ")";
    } else {
      viewerImg.style.transform = "";
    }

    viewerImg.classList.toggle("is-zoomed", zoom > 1);

    var reset = viewer.querySelector(".tl-viewer-zoom-reset");
    var percent = Math.round(zoom * 100) + "%";
    reset.textContent = percent;
    reset.setAttribute("aria-label", "重置缩放，当前 " + percent);
  }

  /* 缩到 next 倍，并让屏幕点 (x, y) 底下的那块像素留在原地 */
  function zoomTo(next, x, y) {
    next = Math.min(ZOOM_MAX, Math.max(1, next));
    if (Math.abs(next - zoom) < 0.001) return;

    var frame = zoomFrame();
    var ratio = next / zoom;
    var offsetX = x - frame.centerX;
    var offsetY = y - frame.centerY;

    zoom = next;
    panX = offsetX - (offsetX - panX) * ratio;
    panY = offsetY - (offsetY - panY) * ratio;
    clampPan(frame.width * zoom, frame.height * zoom);
    paintZoom();
  }

  function resetZoom() {
    zoom = 1;
    panX = 0;
    panY = 0;
    viewerImg.classList.remove("is-dragging", "is-gesture");
    paintZoom();
  }

  /* 按钮和键盘在窗口中心缩放：图本来就居中，锚在图上跟锚在窗口上是一回事 */
  function zoomFromCenter(factor) {
    var rect = viewer.getBoundingClientRect();
    zoomTo(zoom * factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  function toggleZoom(x, y) {
    if (zoom > 1) resetZoom();
    else zoomTo(ZOOM_DOUBLE_TAP, x, y);
  }

  function pointDistance(a, b) {
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy) || 1;
  }

  function findZoomPoint(id) {
    for (var i = 0; i < zoomPoints.length; i++) {
      if (zoomPoints[i].id === id) return zoomPoints[i];
    }
    return null;
  }

  /* ---------- 1 倍下的左右翻页 ----------
     手指横着划：图跟着手指走，松手时位移够（或者甩得够快）就翻一张，
     不够就弹回原位。竖着划不算一回事——这一层是模态的，底下没有可滚的东西，
     判成竖就直接放弃，别把「想放大后上下拖」误当成翻页。

     判定门槛取「56px 或屏宽的 16%」里大的那个：手机上一个拇指随手一划
     就有一百多像素，而误触通常是十几像素；窗口越宽，比例那一项越起作用。 */

  var SWIPE_MIN = 56;
  var SWIPE_RATIO = 0.16;
  var SWIPE_FLING = 0.5; /* px/ms，约 500px/s：短促一甩也认 */
  var swipeAxis = "";    /* "" 还没看出方向 / "x" 横划 / "y" 竖划 */
  var swipeDx = 0;
  var swipeStart = 0;
  var sliding = false;

  function swipeLimit() {
    return Math.max(SWIPE_MIN, viewer.clientWidth * SWIPE_RATIO);
  }

  /* 已经是第一张/最后一张了，还往那边划就是没有下一张 */
  function swipeEdge(dir) {
    if (viewerItems.length < 2) return true;
    return dir > 0 ? viewerIndex >= viewerItems.length - 1 : viewerIndex <= 0;
  }

  /* 到头了把位移压到三成，手感上先告诉你「没有了」，而不是硬邦邦不动 */
  function swipeOffset(dx) {
    var edge = (dx < 0 && swipeEdge(1)) || (dx > 0 && swipeEdge(-1));
    return edge ? dx * 0.3 : dx;
  }

  function paintSwipe(dx) {
    swipeDx = dx;
    viewerImg.style.transform = dx ? "translate3d(" + dx.toFixed(1) + "px,0,0)" : "";
  }

  /* 松手结算：返回 true 表示已经翻页（调用方别再复位缩放） */
  function commitSwipe() {
    if (swipeAxis !== "x" || sliding) {
      swipeAxis = "";
      return false;
    }

    var dx = swipeDx;
    var dir = dx < 0 ? 1 : -1;
    var elapsed = Math.max(1, Date.now() - swipeStart);
    var fling = Math.abs(dx) > 24 && Math.abs(dx) / elapsed > SWIPE_FLING;
    var far = Math.abs(dx) >= swipeLimit();

    swipeAxis = "";
    viewerImg.classList.remove("is-swiping");

    if ((far || fling) && !swipeEdge(dir)) {
      slidePage(dir);
      return true;
    }

    /* 不够远也不够快：弹回原位。is-gesture 这时已经摘掉，
       走的是 .tl-viewer-stage img 上那 0.22s 的过渡 */
    paintSwipe(0);
    return false;
  }

  /* 翻页动画：先把旧图顺着手指方向推出去，再从另一侧把新图拉回来。
     一个 <img> 里换 src，只能分两段做；低动效下直接换图，不做位移。 */
  function slidePage(dir) {
    if (sliding) return;
    sliding = true;

    if (reduceMotion) {
      viewerImg.classList.remove("is-swiping");
      viewerImg.style.transform = "";
      stepViewer(dir);
      sliding = false;
      return;
    }

    var width = viewer.clientWidth || 1;
    var out = dir > 0 ? -width : width;

    /* 手指已经把图拖出去一截了，从那儿接着往外走，别先弹回中间再出发 */
    viewerImg.classList.remove("is-swiping");
    viewerImg.classList.add("is-sliding");
    viewerImg.style.transform = "translate3d(" + out + "px,0,0)";

    window.setTimeout(function () {
      if (viewer.hidden) {
        viewerImg.classList.remove("is-sliding");
        sliding = false;
        return;
      }

      stepViewer(dir); /* 换图；renderViewer 里的 resetZoom 会把 transform 清掉 */

      /* 新图先摆到另一侧、关着过渡，下一帧再放开过渡滑回 0 */
      var from = -out;
      viewerImg.style.transition = "none";
      viewerImg.style.transform = "translate3d(" + from + "px,0,0)";
      void viewerImg.offsetWidth;
      viewerImg.style.transition = "";
      viewerImg.style.transform = "";

      window.setTimeout(function () {
        viewerImg.classList.remove("is-sliding");
        viewerImg.style.transition = "";
        viewerImg.style.transform = "";
        sliding = false;
      }, 240);
    }, 200);
  }

  function onZoomDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    zoomPoints.push({ id: event.pointerId, x: event.clientX, y: event.clientY });
    if (viewerImg.setPointerCapture) {
      try {
        viewerImg.setPointerCapture(event.pointerId);
      } catch (error) {
        /* 指针已经释放时这里会抛；坐标照算，手势不受影响 */
      }
    }
    viewerImg.classList.add("is-gesture");

    if (zoomPoints.length >= 2) {
      var a = zoomPoints[0];
      var b = zoomPoints[1];
      zoomPinch = {
        distance: pointDistance(a, b),
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        zoom: zoom,
        panX: panX,
        panY: panY,
        frame: zoomFrame()
      };
      zoomDrag = null;
      /* 第二根手指一落，横划就作废：这可能是捏合的第一帧 */
      swipeAxis = "";
      swipeDx = 0;
      if (zoom <= 1) viewerImg.style.transform = "";
    } else {
      zoomPinch = null;
      zoomDrag = { x: event.clientX, y: event.clientY, panX: panX, panY: panY, moved: 0 };
      swipeAxis = "";
      swipeDx = 0;
      swipeStart = Date.now();
    }

    /* 手势自己算，别让浏览器再插手滚动与双击缩放 */
    event.preventDefault();
  }

  function onZoomMove(event) {
    var point = findZoomPoint(event.pointerId);
    if (!point) return;

    point.x = event.clientX;
    point.y = event.clientY;

    /* 双指：以按下时的两指中点 + 跨度为准，放大倍率直接取跨度比 */
    if (zoomPinch && zoomPoints.length >= 2) {
      var a = zoomPoints[0];
      var b = zoomPoints[1];
      var next = Math.min(
        ZOOM_MAX,
        Math.max(1, zoomPinch.zoom * (pointDistance(a, b) / zoomPinch.distance))
      );
      var ratio = next / zoomPinch.zoom;
      var midX = (a.x + b.x) / 2;
      var midY = (a.y + b.y) / 2;
      var offsetX = zoomPinch.x - zoomPinch.frame.centerX;
      var offsetY = zoomPinch.y - zoomPinch.frame.centerY;

      zoom = next;
      panX = offsetX - (offsetX - zoomPinch.panX) * ratio + (midX - zoomPinch.x);
      panY = offsetY - (offsetY - zoomPinch.panY) * ratio + (midY - zoomPinch.y);
      clampPan(zoomPinch.frame.width * zoom, zoomPinch.frame.height * zoom);
      paintZoom();
      event.preventDefault();
      return;
    }

    if (!zoomDrag) return;

    var dx = event.clientX - zoomDrag.x;
    var dy = event.clientY - zoomDrag.y;
    zoomDrag.moved = Math.max(zoomDrag.moved, Math.abs(dx) + Math.abs(dy));

    /* 1 倍下：横着划是翻页，竖着划放弃（见上面「1 倍下的左右翻页」） */
    if (zoom <= 1) {
      if (sliding) return;

      if (!swipeAxis) {
        /* 前 6px 分不出方向，先别表态：手指斜着起手很常见 */
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        swipeAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (swipeAxis === "x") viewerImg.classList.add("is-swiping");
      }

      if (swipeAxis === "x") paintSwipe(swipeOffset(dx));
      event.preventDefault();
      return;
    }

    /* 放大后：单指或左键拖拽平移，位移夹在图片边缘以内 */
    panX = zoomDrag.panX + dx;
    panY = zoomDrag.panY + dy;
    var frame = zoomFrame();
    clampPan(frame.width * zoom, frame.height * zoom);
    paintZoom();
    viewerImg.classList.add("is-dragging");
    event.preventDefault();
  }
  function onZoomUp(event) {
    var index = zoomPoints.indexOf(findZoomPoint(event.pointerId));
    if (index < 0) return;

    /* 拖动过就不算「点一下」，否则拖完会被当成双击的第一下 */
    var moved = zoomDrag ? zoomDrag.moved : 99;
    zoomPoints.splice(index, 1);

    if (viewerImg.releasePointerCapture) {
      try {
        viewerImg.releasePointerCapture(event.pointerId);
      } catch (error) {
        /* 同上，捕获早已被浏览器收回 */
      }
    }
    viewerImg.classList.remove("is-dragging");

    if (!zoomPoints.length) {
      zoomDrag = null;
      zoomPinch = null;
      viewerImg.classList.remove("is-gesture");

      /* 系统把指针收走了（来电、系统手势）：当作没划过，弹回去 */
      if (event.type === "pointercancel") {
        swipeAxis = "";
        viewerImg.classList.remove("is-swiping");
        paintSwipe(0);
      }

      /* 横划先结算：翻页就从这儿走，没翻成再交给下面的复位 */
      if (commitSwipe()) {
        zoomDragEnd = Date.now();
        return;
      }

      /* 捏合、滚轮常停在 1.02 倍这种「看得出歪一点」的位置，收尾时收回 1 倍 */
      if (zoom < 1.05) resetZoom();
      if (moved < 10) onZoomTap(event);
      if (moved > 10) zoomDragEnd = Date.now();
      return;
    }

    /* 双指抬起一根：剩下那根接着拖，画面别突然跳回去 */
    zoomPinch = null;
    zoomDrag = {
      x: zoomPoints[0].x,
      y: zoomPoints[0].y,
      panX: panX,
      panY: panY,
      moved: 99
    };
  }

  /* 双击缩放：鼠标双击和手指连点走同一套判定（触摸端的 dblclick 各浏览器不一致） */
  function onZoomTap(event) {
    var now = Date.now();
    if (
      now - zoomLastTap.time < 320 &&
      Math.abs(event.clientX - zoomLastTap.x) < 26 &&
      Math.abs(event.clientY - zoomLastTap.y) < 26
    ) {
      zoomLastTap.time = 0;
      toggleZoom(event.clientX, event.clientY);
      return;
    }
    zoomLastTap.time = now;
    zoomLastTap.x = event.clientX;
    zoomLastTap.y = event.clientY;
  }

  function onZoomWheel(event) {
    event.preventDefault();

    /* 触控板捏合也是 wheel，但 delta 小得多，系数要放大才推得动 */
    var scale = event.ctrlKey ? 0.01 : event.deltaMode === 1 ? 0.05 : 0.0018;
    zoomTo(zoom * Math.exp(-event.deltaY * scale), event.clientX, event.clientY);

    viewerImg.classList.add("is-gesture");
    window.clearTimeout(zoomWheelTimer);
    zoomWheelTimer = window.setTimeout(function () {
      viewerImg.classList.remove("is-gesture");
    }, 160);
  }

  function openViewer(node) {
    if (!viewer) {
      viewer = buildViewer();
      bindViewer();
    }
    if (!viewerItems.length) collectViewerItems();

    var index = -1;
    for (var i = 0; i < viewerItems.length; i++) {
      if (viewerItems[i].node === node) {
        index = i;
        break;
      }
    }
    if (index < 0) return;

    viewerSourceBox = node.closest ? node.closest("[data-carousel]") : null;
    viewerIndex = index;
    viewerLastFocus = document.activeElement;
    renderViewer();

    viewer.hidden = false;
    document.documentElement.classList.add("tl-viewer-open");
    /* 目录浮条据此先收起来：它是模态，底下的东西不该露一角 */
    document.dispatchEvent(new Event("tl-viewer-opened"));
    viewer.querySelector(".tl-viewer-close").focus();
  }

  function closeViewer() {
    if (!viewer || viewer.hidden) return;

    viewer.hidden = true;
    document.documentElement.classList.remove("tl-viewer-open");
    document.dispatchEvent(new Event("tl-viewer-closed"));
    resetZoom();
    viewerImg.removeAttribute("src");

    if (viewerLastFocus && viewerLastFocus.focus) viewerLastFocus.focus();
    viewerLastFocus = null;
  }

  function stepViewer(delta) {
    if (viewerItems.length < 2) return;
    viewerIndex = (viewerIndex + delta + viewerItems.length) % viewerItems.length;
    renderViewer();
  }

  function bindViewer() {
    viewer.querySelector(".tl-viewer-close").addEventListener("click", closeViewer);
    viewer.querySelector(".tl-viewer-prev").addEventListener("click", function () {
      stepViewer(-1);
    });
    viewer.querySelector(".tl-viewer-next").addEventListener("click", function () {
      stepViewer(1);
    });

    viewer.querySelector(".tl-viewer-zoom-in").addEventListener("click", function () {
      zoomFromCenter(ZOOM_BUTTON_STEP);
    });
    viewer.querySelector(".tl-viewer-zoom-out").addEventListener("click", function () {
      zoomFromCenter(1 / ZOOM_BUTTON_STEP);
    });
    viewer.querySelector(".tl-viewer-zoom-reset").addEventListener("click", resetZoom);

    viewerImg.addEventListener("pointerdown", onZoomDown);
    viewerImg.addEventListener("pointermove", onZoomMove);
    viewerImg.addEventListener("pointerup", onZoomUp);
    viewerImg.addEventListener("pointercancel", onZoomUp);
    viewerImg.addEventListener("wheel", onZoomWheel, { passive: false });

    /* 窗口变了，放大后的可拖动范围跟着变；不重新夹一次，图片会歪出边界 */
    window.addEventListener("resize", function () {
      if (viewer.hidden || zoom <= 1) return;
      var frame = zoomFrame();
      clampPan(frame.width * zoom, frame.height * zoom);
      paintZoom();
    });

    /* 点背景关闭；点图片本身不关。
       刚拖完图手抬在外面的那次 click 不算数，否则一松手就把查看器关了。 */
    viewer.addEventListener("click", function (event) {
      if (Date.now() - zoomDragEnd < 260) return;
      if (event.target === viewer || event.target.className === "tl-viewer-stage") {
        closeViewer();
      }
    });

    viewer.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeViewer();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepViewer(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepViewer(1);
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomFromCenter(ZOOM_BUTTON_STEP);
      } else if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomFromCenter(1 / ZOOM_BUTTON_STEP);
      } else if (event.key === "0") {
        event.preventDefault();
        resetZoom();
      } else if (event.key === "Tab") {
        /* 焦点别跑到背后的页面上 */
        var focusable = Array.prototype.filter.call(
          viewer.querySelectorAll("button"),
          function (btn) {
            return !btn.hidden;
          }
        );
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* 图片改由查看器打开；没有 JS 时 <a> 仍然指向原图 */
  if (document.querySelector("[data-timeline]")) {
    document.addEventListener("click", function (event) {
      var node = event.target.closest
        ? event.target.closest(".tl-photo, .tl-slide")
        : null;
      if (!node) return;

      /* 轮播的幻灯片是叠起来的；点击落到哪张都只认当前显示的那张 */
      if (node.classList.contains("tl-slide")) {
        var active = node.parentElement
          ? node.parentElement.querySelector(".tl-slide.is-on")
          : null;
        if (active) node = active;
      }

      event.preventDefault();
      openViewer(node);
    });
  }

  /* ---------- 目录 & 回到顶部 ----------
     目录不写进 HTML：章节标题只有一处真相（.tl-chapter-title），这里从 DOM 读，
     改标题、加章节、换时代色都不用回头同步第二份。

     三件事各管一处：
     · 当前章 = 最后一个「顶边越过视口 36%」的章节，跟阅读视线的位置一致；
     · 浮条底边那条 = 整页滚动比例，翻到页底才是满格；
     · 点目录项 = 平滑滚过去，再把焦点交给章节标题，键盘用户不会停在原地。 */

  (function buildDirectory() {
    var root = timelineRoot || document.querySelector("[data-timeline]");
    if (!root) return;

    var sections = Array.prototype.slice.call(root.querySelectorAll(".tl-chapter"));
    if (!sections.length) return;

    var ERA_NAMES = { ct: "Create top", mcg: "MyCreateGift", comet: "Comet" };

    function eraOf(section) {
      if (section.classList.contains("tl-chapter--ct")) return "ct";
      if (section.classList.contains("tl-chapter--mcg")) return "mcg";
      return "comet";
    }

    function pad2(n) {
      return (n < 10 ? "0" : "") + n;
    }

    var items = sections.map(function (section, i) {
      var heading = section.querySelector(".tl-chapter-title");
      if (heading && !heading.id) heading.id = "ch-" + i;
      return {
        section: section,
        heading: heading,
        id: heading ? heading.id : "",
        title: heading ? heading.textContent.trim() : "第 " + (i + 1) + " 章",
        era: eraOf(section),
        index: i,
        number: pad2(i + 1)
      };
    });

    var dock = document.createElement("div");
    dock.className = "tl-dock";
    dock.innerHTML =
      '<div class="tl-dock-bar">' +
        '<button type="button" class="tl-dock-btn tl-dock-open" aria-expanded="false" aria-controls="tl-toc">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h10"/></svg>' +
          "目录" +
          '<span class="tl-dock-count" aria-hidden="true">' +
            '<span class="tl-dock-cur">00</span>' +
            '<span class="tl-dock-slash">/</span>' +
            items.length +
          "</span>" +
        "</button>" +
        '<button type="button" class="tl-dock-btn tl-dock-top" aria-label="回到顶部" title="回到顶部">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18.5V5.5M6 11l6-6 6 6"/></svg>' +
        "</button>" +
        '<span class="tl-dock-progress" aria-hidden="true"></span>' +
      "</div>" +
      '<nav class="tl-toc" id="tl-toc" aria-label="章节目录" hidden>' +
        '<div class="tl-toc-head">' +
          '<h2 class="tl-toc-title">目录</h2>' +
          '<button type="button" class="tl-toc-close" aria-label="关闭目录">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
          "</button>" +
        "</div>" +
        '<div class="tl-toc-body"></div>' +
        '<div class="tl-toc-foot">' +
          '<button type="button" class="tl-toc-top">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18.5V5.5M6 11l6-6 6 6"/></svg>' +
            "回到顶部" +
          "</button>" +
          '<span class="tl-toc-progress" aria-hidden="true">0%</span>' +
        "</div>" +
      "</nav>";

    /* 按时代分组：名字只在时代换的时候出现一次，十三章不至于排成一条没有结构的清单 */
    var body = dock.querySelector(".tl-toc-body");
    var list = null;
    var groupEra = "";

    items.forEach(function (item) {
      if (item.era !== groupEra) {
        groupEra = item.era;

        var group = document.createElement("div");
        group.className = "tl-toc-group";
        group.setAttribute("data-era", item.era);

        var name = ERA_NAMES[item.era];
        if (name) {
          var label = document.createElement("h3");
          label.className = "tl-toc-era";
          label.textContent = name;
          group.appendChild(label);
        }

        list = document.createElement("ol");
        list.className = "tl-toc-list";
        /* 序号写在行首，但语义上的编号也接上，读屏不会从 1 重数 */
        list.start = item.index + 1;
        group.appendChild(list);
        body.appendChild(group);
      }

      var li = document.createElement("li");
      var link = document.createElement("a");
      link.className = "tl-toc-link";
      link.href = "#" + item.id;
      link.setAttribute("data-index", String(item.index));
      link.innerHTML =
        '<span class="tl-toc-dot" aria-hidden="true"></span>' +
        '<span class="tl-toc-num">' + item.number + "</span>" +
        '<span class="tl-toc-name"></span>';
      link.querySelector(".tl-toc-name").textContent = item.title;

      li.appendChild(link);
      list.appendChild(li);

      item.link = link;
      item.li = li;
    });

    document.body.appendChild(dock);

    var openBtn = dock.querySelector(".tl-dock-open");
    var closeBtn = dock.querySelector(".tl-toc-close");
    var toc = dock.querySelector(".tl-toc");
    var tocTop = dock.querySelector(".tl-toc-top");
    var topBtn = dock.querySelector(".tl-dock-top");
    var curEl = dock.querySelector(".tl-dock-cur");
    var fillEl = dock.querySelector(".tl-dock-progress");
    var percentEl = dock.querySelector(".tl-toc-progress");
    var pageTitle = document.getElementById("tl-title");

    var current = -1;
    var frame = 0;
    var isOpen = false;
    var closeTimer = 0;
    var pendingIndex = -1;
    var pendingTimer = 0;

    /* ---------- 当前章 ---------- */

    function setCurrent(next) {
      if (next === current) return;
      if (current >= 0 && items[current]) items[current].link.removeAttribute("aria-current");
      current = next;
      var item = next >= 0 ? items[next] : null;
      if (item) item.link.setAttribute("aria-current", "true");
      curEl.textContent = item ? item.number : "00";
    }

    function scrollRatio() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return 0;
      var y = window.scrollY || window.pageYOffset || 0;
      var ratio = y / max;
      return ratio < 0 ? 0 : ratio > 1 ? 1 : ratio;
    }

    /* 一帧里只量一次：先全部读，再写样式，别让读写交替触发重排 */
    function measure() {
      frame = 0;
      var y = window.scrollY || window.pageYOffset || 0;
      /* 视线的位置，不是页面的位置：短窗口里别把判定线压到标题上 */
      var probe = y + Math.min(window.innerHeight * 0.36, 340);
      var next = -1;

      for (var i = 0; i < items.length; i++) {
        if (items[i].section.getBoundingClientRect().top + y <= probe) next = i;
        else break;
      }

      var ratio = scrollRatio();
      setCurrent(next);
      fillEl.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      percentEl.textContent = Math.round(ratio * 100) + "%";
    }

    function requestMeasure() {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    }

    /* ---------- 开合 ---------- */

    /* 十三章一屏放不下：开面板时先滚到当前章，别让人自己找自己在哪 */
    function scrollTocToCurrent() {
      if (current < 0 || !items[current]) return;
      var max = body.scrollHeight - body.clientHeight;
      if (max <= 0) return;
      body.scrollTop = Math.min(
        max,
        Math.max(0, items[current].li.offsetTop - body.clientHeight * 0.36)
      );
    }

    function openToc() {
      if (isOpen) return;
      isOpen = true;
      window.clearTimeout(closeTimer);
      toc.hidden = false;
      /* 撤掉 [hidden] 后先让浏览器排一次版，过渡才不是「瞬间出现」 */
      void toc.offsetHeight;
      toc.classList.add("is-open");
      openBtn.setAttribute("aria-expanded", "true");
      dock.setAttribute("data-open", "");
      scrollTocToCurrent();
      requestMeasure();
    }

    function closeToc(returnFocus) {
      if (!isOpen) return;
      isOpen = false;
      toc.classList.remove("is-open");
      openBtn.setAttribute("aria-expanded", "false");
      dock.removeAttribute("data-open");
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(function () {
        if (!isOpen) toc.hidden = true;
      }, reduceMotion ? 0 : 160);
      if (returnFocus) openBtn.focus();
    }

    /* ---------- 跳转 ---------- */

    function focusEl(el) {
      if (!el) return;
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }

    function replaceHash(hash) {
      if (!history.replaceState) return;
      try {
        history.replaceState(null, "", hash || location.pathname + location.search);
      } catch (error) {
        /* file:// 下有些浏览器不许改历史记录；跳转本身不受影响 */
      }
    }

    /* 顶栏给正文让出的高度，就是 base.css 里的 scroll-padding-top。
       从 CSS 里读，别在这儿再写一遍数字。 */
    function scrollPadTop() {
      var value = window.getComputedStyle(document.documentElement).scrollPaddingTop;
      var pad = parseFloat(value);
      return isNaN(pad) ? 0 : pad;
    }

    /* 相框高度要等图片加载才知道（16:9 → 真实比例），所以跳转途中上面那些
       一撑开，落点就被往下推——长距离跳一次常常偏出两三百像素。
       布局稳定后再对一次位：差得多补一次，差得少就别动。 */
    function alignPending() {
      if (pendingIndex < 0) return;
      var item = items[pendingIndex];
      if (!item) {
        pendingIndex = -1;
        return;
      }

      var delta = item.section.getBoundingClientRect().top - scrollPadTop();
      if (Math.abs(delta) < 6) {
        pendingIndex = -1;
        return;
      }
      window.scrollTo({ top: (window.scrollY || 0) + delta, behavior: "auto" });
    }

    function clearPending() {
      pendingIndex = -1;
      window.clearTimeout(pendingTimer);
    }

    function goTo(index) {
      var item = items[index];
      if (!item) return;

      /* 先点亮，再滚动：长距离平滑滚动途中还会一章章扫过去，这是有意的 */
      setCurrent(index);
      focusEl(item.heading);
      /* 偏移量不自己算：scroll-padding-top 在 base.css 里已经给顶栏留好了位置 */
      item.section.scrollIntoView({
        block: "start",
        behavior: reduceMotion ? "auto" : "smooth"
      });
      if (item.id) replaceHash("#" + item.id);

      pendingIndex = index;
      window.clearTimeout(pendingTimer);
      pendingTimer = window.setTimeout(clearPending, 4000);
    }

    function toTop() {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      setCurrent(-1);
      clearPending();
      focusEl(pageTitle);
      replaceHash("");
    }

    /* ---------- 事件 ---------- */

    openBtn.addEventListener("click", function () {
      if (isOpen) closeToc(false);
      else openToc();
    });

    closeBtn.addEventListener("click", function () {
      closeToc(true);
    });

    topBtn.addEventListener("click", toTop);

    tocTop.addEventListener("click", function () {
      closeToc(false);
      toTop();
    });

    toc.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest(".tl-toc-link") : null;
      if (!link) return;
      event.preventDefault();
      goTo(Number(link.getAttribute("data-index")));
      /* 焦点已经交给章节标题，这里别再抢回浮条 */
      closeToc(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !isOpen) return;
      closeToc(true);
    });

    document.addEventListener("click", function (event) {
      if (!isOpen) return;
      if (dock.contains(event.target)) return;
      closeToc(false);
    });

    document.addEventListener("tl-viewer-opened", function () {
      closeToc(false);
    });

    window.addEventListener("scroll", requestMeasure, { passive: true });
    window.addEventListener("resize", requestMeasure);
    window.addEventListener("load", requestMeasure);
    window.addEventListener("pageshow", requestMeasure);

    /* 滚动停稳后校正落点（Chrome 111+ 有 scrollend；没有就靠下面的 ResizeObserver） */
    if ("onscrollend" in window) window.addEventListener("scrollend", alignPending);

    /* 自己动了手，就别再替他对位 */
    ["wheel", "touchstart", "keydown"].forEach(function (type) {
      window.addEventListener(type, clearPending, { passive: true });
    });

    /* 图片陆续加载会把时间线撑长：进度条、当前章、以及刚跳过去的落点都要重算 */
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        alignPending();
        requestMeasure();
      }).observe(root);
    }

    measure();
  })();
})();
