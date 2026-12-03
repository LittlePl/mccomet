/**
 * 站点构建：把 src/pages 里的正文套进 src/partials 的公共外壳。
 *
 * 零依赖，产物是纯静态 HTML，直接放根目录用 GitHub Pages 托管。
 * 改导航只需要改下面的 NAV 数组，然后 `node src/build.mjs`。
 */
import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "src");

/* ---------------- 站点结构：唯一真相 ---------------- */

const NAV = [
  { file: "team.html", label: "玩家团体" },
  // 下面两页还没做，先统一指向 404；页面建好后删掉 href 即可恢复
  { file: "timeline.html", label: "时间线" },
  { file: "donate.html", label: "赞助支持" },
  { href: "https://doc.mccomet.top", label: "文档站 ↗", external: true },
];

const SHEET_ONLY = [];

/* ---------------- 小工具 ---------------- */

// 统一换行：Windows 上写的文件可能是 CRLF
const read = async (p) => (await readFile(p, "utf8")).replace(/\r\n/g, "\n");

/** 解析 `---` 包起来的 front matter */
function parsePage(src, name) {
  if (!src.startsWith("---\n")) throw new Error(`${name}: 缺少 front matter`);
  const end = src.indexOf("\n---\n", 4);
  if (end === -1) throw new Error(`${name}: front matter 没有闭合`);
  const data = {};
  for (const line of src.slice(4, end).split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: src.slice(end + 5).trim() };
}

function linkAttrs(p, active) {
  const href = p.href ?? p.file;
  const ext = p.external ? ' target="_blank" rel="noopener"' : "";
  const cur = !p.external && p.file === active ? ' aria-current="page"' : "";
  return `href="${href}"${ext}${cur}`;
}

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------------- 构建 ---------------- */

const [shell, head, header, footer, wordmark] = await Promise.all([
  read(join(SRC, "partials/shell.html")),
  read(join(SRC, "partials/head.html")),
  read(join(SRC, "partials/header.html")),
  read(join(SRC, "partials/footer.html")),
  read(join(SRC, "partials/wordmark.svg")),
]);

/** 字标在同一页出现两次（顶栏 + 底栏），渐变 id 必须各给一份，避免重复 id */
const brandWord = (uid) => wordmark.replaceAll("__wm-grad", `wm-grad-${uid}`);

const buildId = Date.now().toString(36);
const files = (await readdir(join(SRC, "pages"))).filter((f) => f.endsWith(".html")).sort();
const built = [];

for (const file of files) {
  const { data, body } = parsePage(await read(join(SRC, "pages", file)), file);

  for (const key of ["title", "description"]) {
    if (!data[key]) throw new Error(`${file}: front matter 缺少 ${key}`);
  }

  const nav = NAV.map(
    (p) => `      <li><a ${linkAttrs(p, file)}>${p.label}</a></li>`
  ).join("\n");

  const sheet = [...NAV, ...SHEET_ONLY]
    .map((p) => `    <a ${linkAttrs(p, file)}>${p.label}</a>`)
    .join("\n");

  const pageCss = data.css
    ? `<link rel="stylesheet" href="assets/css/${data.css}?v=${buildId}">`
    : "";

  let headOut = head
    .replaceAll("{{title}}", escapeHtml(data.title))
    .replaceAll("{{description}}", escapeHtml(data.description))
    .replaceAll("{{pageCss}}", pageCss);

  // 404 会在任意深度的地址上被返回，相对路径会指到不存在的目录，
  // 所以给它一个 <base>，让 assets / 导航都从根解析。
  if (data.base) {
    headOut = headOut.replace(
      '<meta charset="utf-8">',
      `<meta charset="utf-8">\n<base href="${escapeHtml(data.base)}">`
    );
  }

  const headerOut = header
    .replaceAll("{{nav}}", nav)
    .replaceAll("{{navSheet}}", sheet)
    .replaceAll("{{brandWord}}", brandWord("nav"));

  const footerOut = footer.replaceAll("{{brandWord}}", brandWord("footer"));

  // 用函数形式替换，避免正文里的 `$&` 之类被当成替换模式
  let html = shell
    .replace("{{head}}", () => headOut)
    .replace("{{header}}", () => headerOut)
    .replace("{{footer}}", () => footerOut)
    .replace("{{content}}", () => body)
    // 构建号在 head 与 footer 里都要用，最后统一替换
    .replaceAll("{{buildId}}", buildId);

  // nav: bar —— 画布是深色，顶部仍保持展开态，但整行铺一层页面底色；
  // 滚动后交给通用的浮空胶囊。标记给 timeline.css 用。
  if (data.nav === "bar") {
    html = html.replace(
      '<html lang="zh-CN" class="no-js">',
      '<html lang="zh-CN" class="no-js has-nav-bar">'
    );
  }

  const leftover = html.match(/\{\{\w+\}\}/);
  if (leftover) throw new Error(`${file}: 还有没替换的占位 ${leftover[0]}`);

  const banner = `<!-- 由 src/build.mjs 生成，请改 src/ 下的文件后重新构建 -->\n`;
  await writeFile(join(ROOT, file), banner + html, "utf8");
  built.push(file);
}

console.log(`构建完成：${built.join("、")}`);
