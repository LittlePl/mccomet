/**
 * 赞助页：读 data/donors.json，算总数、渲染名单。
 *
 * 数据是仓库里的静态 JSON，改记录直接改那个文件，不需要重新构建页面。
 * 任何一步失败都退回到「去文档站看财务页」，不让页面出现空白或转圈。
 */
(function () {
  "use strict";

  var list = document.querySelector("[data-donors]");
  if (!list) return;

  var totalEl = document.querySelector("[data-total]");
  var countEl = document.querySelector("[data-count]");
  var latestEl = document.querySelector("[data-latest]");
  var financeUrl = "https://doc.mccomet.top/server/account.html";

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function money(n) {
    var num = Number(n);
    if (!isFinite(num)) return "¥0";
    return "¥" + num.toLocaleString("zh-CN");
  }

  function fallback() {
    list.innerHTML =
      '<li class="donor-empty">赞助记录暂时没加载出来。' +
      '可以先去看<a href="' + financeUrl + '" target="_blank" rel="noopener">文档站的财务页</a>。</li>';
    if (countEl) countEl.textContent = "—";
    if (latestEl) latestEl.textContent = "—";
  }

  fetch("data/donors.json", { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (rows) {
      if (!Array.isArray(rows) || rows.length === 0) throw new Error("empty");

      rows = rows.slice().sort(function (a, b) {
        return String(b.date || "").localeCompare(String(a.date || ""));
      });

      var total = rows.reduce(function (sum, r) {
        return sum + (Number(r.amount) || 0);
      }, 0);

      if (totalEl) totalEl.textContent = money(total);
      if (countEl) countEl.textContent = rows.length + " 人次";
      if (latestEl) latestEl.textContent = rows[0].date || "—";

      list.innerHTML = rows
        .map(function (r) {
          var head =
            '<div class="donor-row">' +
            '<span class="donor-name">' + esc(r.name || "匿名") + "</span>" +
            '<span class="donor-amt">' + money(r.amount) + "</span>" +
            "</div>";
          var msg = r.message ? '<p class="donor-msg">' + esc(r.message) + "</p>" : "";
          var date = r.date
            ? '<time class="donor-date" datetime="' + esc(r.date) + '">' + esc(r.date) + "</time>"
            : "";
          return '<li class="donor">' + head + msg + date + "</li>";
        })
        .join("");
    })
    .catch(function (err) {
      console.warn("赞助数据加载失败：", err);
      fallback();
    });
})();
