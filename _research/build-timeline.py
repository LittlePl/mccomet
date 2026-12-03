"""把旧站 timeline.html 的正文抽出来，生成新的 src/pages/timeline.html。一次性脚本。"""
import re, html, pathlib, json

SRC = pathlib.Path(r"D:\Users\29851\Desktop\网站\Minecraft_wz\timeline.html")
OUT = pathlib.Path(r"D:\Users\29851\Desktop\网站\www.mccomet.top\src\pages\timeline.html")

s = SRC.read_text(encoding="utf-8", errors="replace")
region = s[s.index('<section id="time-line"'): s.index('<section id="time-line-end">')]
region = re.sub(r"<!--[\s\S]*?-->", "", region)

CHAPTERS = [(m.group(1).strip(), m.start(), m.end())
            for m in re.finditer(r'<h3 class="timeline-title">([^<]+)</h3>', region)]

KEEP = re.compile(r"<(/?)(b|strong|i|em)\b[^>]*>")


def sanitize(fragment):
    """只留 b/strong/i/em，其余标签去掉；<br> 转换行。"""
    t = re.sub(r"<br\s*/?>", "\n", fragment)
    t = re.sub(r"<(?!/?(?:b|strong|i|em)\b)[^>]+>", "", t)
    t = t.replace("<b>", "<strong>").replace("</b>", "</strong>")
    return t


def plain(fragment):
    t = re.sub(r"<br\s*/?>", "\n", fragment)
    t = re.sub(r"<[^>]+>", "", t)
    t = html.unescape(t)
    lines = [re.sub(r"[ \t\u3000]+", " ", ln).strip() for ln in t.split("\n")]
    return "\n".join([ln for ln in lines if ln])


def inner(block, pattern):
    m = re.search(pattern, block)
    return m.group(1) if m else ""


def paragraphs(fragment):
    t = sanitize(fragment)
    lines = []
    for raw in t.split("\n"):
        raw = re.sub(r"[ \t\u3000]{2,}", " ", raw).strip()
        if raw:
            lines.append(raw)
    return lines


def photos(fragment):
    out = []
    for m in re.finditer(r'<img\s+src="([^"]*)"(?:\s+alt="([^"]*)")?', fragment):
        if m.group(1).strip():
            out.append({"src": m.group(1), "alt": (m.group(2) or "").strip()})
    return out


def esc(t):
    return html.escape(t, quote=True)


def indent(block, spaces):
    pad = " " * spaces
    return "\n".join(pad + ln if ln.strip() else ln for ln in block.split("\n"))


def render_photos(imgs, pad):
    if not imgs:
        return ""
    items = "\n".join(
        f'<a class="tl-photo" href="{esc(i["src"])}" target="_blank" rel="noopener"'
        f' aria-label="{esc(i["alt"] or "查看大图")}">'
        f'<img src="{esc(i["src"])}" alt="{esc(i["alt"])}" loading="lazy" decoding="async"'
        f' referrerpolicy="no-referrer"></a>'
        for i in imgs
    )
    return indent(f'<div class="tl-photos">\n{indent(items, 2)}\n</div>\n', pad)


def render_paras(paras, pad):
    return indent("\n".join(f"<p>{p}</p>" for p in paras), pad)


def render_feature(chunk):
    imgs = photos(chunk)
    head = inner(chunk, r'<h2 class="main-heading"[^>]*>([\s\S]*?)</h2>')
    desc = inner(chunk, r'<div class="description"[^>]*>([\s\S]*?)</div>')
    head_html = re.sub(r"\s+", " ", head).strip()
    head_html = re.sub(r"<span[^>]*>", "<span>", head_html)
    head_html = re.sub(r"<(?!span|/span)[^>]+>", "", head_html)
    slides = "\n".join(
        f'<div class="tl-slide{" is-on" if n == 0 else ""}">'
        f'<img src="{esc(i["src"])}" alt="{esc(i["alt"])}" loading="lazy" decoding="async" referrerpolicy="no-referrer">'
        f"</div>"
        for n, i in enumerate(imgs)
    )
    return (
        '        <figure class="tl-feature tl-reveal">\n'
        '          <div class="tl-frame">\n'
        '            <div class="tl-slides" data-carousel>\n'
        f'{indent(slides, 14)}\n'
        '            </div>\n'
        '          </div>\n'
        '          <figcaption class="tl-feature-text">\n'
        f'            <h3 class="tl-feature-title">{head_html}</h3>\n'
        '            <div class="tl-text">\n'
        f'{render_paras(paragraphs(desc), 14)}\n'
        '            </div>\n'
        '          </figcaption>\n'
        '        </figure>\n'
    )


def render_item(li):
    m = re.search(r'<div class="direction-(l|r)"', li)
    if not m:
        return ""
    side = m.group(1)
    imgs = photos(li)
    flag_raw = inner(li, r'<span class="flag"[^>]*>([\s\S]*?)</span>')
    desc = inner(li, r'<div class="desc"[^>]*>([\s\S]*?)</div>')
    date = plain(flag_raw)
    paras = paragraphs(desc)
    out = [
        f'          <li class="tl-item tl-item--{side} tl-reveal">',
        '            <div class="tl-body">',
    ]
    ph = render_photos(imgs, 14)
    if ph:
        out.append(ph.rstrip("\n"))
        out.append("")
    out.append('              <div class="tl-flagline">')
    out.append('                <span class="tl-node" aria-hidden="true"></span>')
    out.append(f'                <p class="tl-flag">{esc(date)}</p>')
    out.append('              </div>')
    out.append('              <div class="tl-card">')
    out.append(render_paras(paras, 16))
    out.append("              </div>")
    out.append("            </div>")
    out.append("          </li>")
    return "\n".join(out) + "\n"


chapters_html = []
stats = {"chapters": 0, "features": 0, "items": 0, "photos": 0, "emptySrc": 0, "dating": 0}

# 时代配色：前六章是 Create top，中间两章是 MCG，从「走向正轨」起是 Comet
ERA_BY_CHAPTER = ["ct", "ct", "ct", "ct", "ct", "ct", "mcg", "mcg", "comet", "comet"]

for idx, (title, start, end) in enumerate(CHAPTERS):
    era = ERA_BY_CHAPTER[idx] if idx < len(ERA_BY_CHAPTER) else "comet"
    seg_end = CHAPTERS[idx + 1][1] if idx + 1 < len(CHAPTERS) else len(region)
    seg = region[end:seg_end]

    marks = [(m.start(), m.group(0)) for m in re.finditer(r'<div class="breaking-event-container"|<ul class="timeline"', seg)]
    blocks = []
    for i, (pos, tag) in enumerate(marks):
        stop = marks[i + 1][0] if i + 1 < len(marks) else len(seg)
        blocks.append(("feature" if "breaking" in tag else "list", seg[pos:stop]))

    body = [
        f'      <section class="tl-chapter tl-chapter--{era}" aria-labelledby="ch-{idx}">',
        f'        <h2 class="tl-chapter-title tl-reveal" id="ch-{idx}">{esc(title)}</h2>',
    ]

    for kind, chunk in blocks:
        if kind == "feature":
            body.append(render_feature(chunk).rstrip("\n"))
            stats["features"] += 1
            stats["photos"] += len(photos(chunk))
        else:
            items = re.findall(r"<li>([\s\S]*?)</li>", chunk)
            body.append('        <ol class="tl-list">')
            for li in items:
                rendered = render_item(li)
                if rendered:
                    body.append(rendered.rstrip("\n"))
                    stats["items"] += 1
                    stats["photos"] += len(photos(li))
            body.append("        </ol>")

    body.append("      </section>")
    chapters_html.append("\n\n".join(body))
    stats["chapters"] += 1

FALLING = [
    ("6%", "14px", "23s", "0s", "#2c4a8b"),
    ("18%", "10px", "31s", "9s", "#8fa9d6"),
    ("27%", "18px", "41s", "3s", "#2f8f83"),
    ("38%", "12px", "27s", "14s", "#6b6b73"),
    ("49%", "16px", "37s", "6s", "#7a5ea8"),
    ("58%", "11px", "29s", "19s", "#8fa9d6"),
    ("66%", "20px", "47s", "1s", "#2c4a8b"),
    ("74%", "13px", "25s", "12s", "#b45a5a"),
    ("82%", "15px", "35s", "8s", "#6b6b73"),
    ("90%", "9px", "22s", "16s", "#8fa9d6"),
    ("96%", "17px", "39s", "4s", "#7a5ea8"),
    ("12%", "8px", "19s", "21s", "#2f8f83"),
]
falling_html = "\n".join(
    f'        <span style="--x:{x};--s:{sz};--d:{d};--y:{y};--c:{c}"></span>'
    for x, sz, d, y, c in FALLING
)

page = f"""---
title: 时间线 — 陆上彗星 Comet
description: 从 2022 年 2 月第一张地图开始，Comet 的四张地图、每一次转折，都按日期排在这里。
css: timeline.css
nav: fixed
---
<main id="main">

  <div class="tl" data-timeline>
    <div class="tl-sky" aria-hidden="true">
      <div class="tl-stars"></div>
      <div class="tl-falling">
{falling_html}
      </div>
    </div>

    <div class="container tl-head">
      <h1 class="tl-title" id="tl-title">服务器<span>时间线</span></h1>
      <p class="tl-lede">回顾我们一路走来的艰苦历程，看看 Comet 是如何一步步走到今天的。</p>
      <div class="tl-note">
        <h2 class="tl-note-title">看之前，先知道四件事</h2>
        <ul>
          <li>聊天记录截图中出现的用户头像，不代表其现在的头像；</li>
          <li>点击图片可以在新标签页看大图；</li>
          <li>有些截图的拍摄日期不是当天，请注意；</li>
          <li>本页图片很多，加载慢的话刷新一下，或者换个网络环境。</li>
        </ul>
      </div>
    </div>

    <div class="container tl-chapters">
{chr(10).join(chapters_html)}
    </div>

    <div class="container tl-end">
      <p>时间线还在往下写。四周目的记录，等它跑完这一程再补。</p>
      <a class="tl-back" href="index.html">回首页</a>
    </div>
  </div>

</main>

<script src="assets/js/timeline.js?v={{buildId}}" defer></script>
"""

OUT.write_text(page, encoding="utf-8")
print(json.dumps(stats, ensure_ascii=False))
print("bytes:", len(page.encode("utf-8")))
