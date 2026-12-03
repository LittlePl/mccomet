"""把外链 CSS / timeline.js 内联成一个单文件，方便在没有 http 服务时用 file:// 预览。"""
import pathlib, re

root = pathlib.Path(r"D:\Users\29851\Desktop\网站\www.mccomet.top")
html = (root / "timeline.html").read_text(encoding="utf-8")


def inline_css(m):
    href = m.group(1).split("?")[0]
    path = root / href
    if not path.is_file():
        return m.group(0)
    # utf-8-sig：吃掉 BOM，否则内联进 <style> 后会把紧跟的第一条规则顶掉
    return f"<style>\n/* {href} */\n{path.read_text(encoding='utf-8-sig')}\n</style>"


def inline_js(m):
    src = m.group(1).split("?")[0]
    path = root / src
    if path.name != "timeline.js" or not path.is_file():
        return '<script src="' + m.group(1) + '" defer></script>'
    return f"<script>\n{path.read_text(encoding='utf-8')}\n</script>"


html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
html = re.sub(r'<script src="([^"]+)" defer></script>', inline_js, html)
html = re.sub(r'<link rel="preload"[^>]*>', "", html)
html = re.sub(r'<link rel="icon"[^>]*>', "", html)
html = re.sub(r'<link rel="apple-touch-icon"[^>]*>', "", html)

# app.js 会改导航和时钟，预览里不需要，去掉
html = re.sub(r'<script src="assets/js/app\.js[^"]*"[^>]*></script>', "", html)

# 图片是断的，给每张幻灯片一个颜色，方便肉眼确认到底切到第几张
debug = """
<style>
  .tl-slide:nth-child(1) { background: #c2405a; }
  .tl-slide:nth-child(2) { background: #2f8f83; }
  .tl-slide:nth-child(3) { background: #3b5bbf; }
  .tl-slide:nth-child(4) { background: #b8860b; }
  .tl-slide:nth-child(5) { background: #7a5ea8; }
  .tl-slide:nth-child(6) { background: #4a7c59; }
  .tl-slide:nth-child(7) { background: #8c4a2f; }
  .tl-slide img { visibility: hidden; }
</style>
"""
# 调试色块只用于肉眼确认轮播，出图时注释掉`n# html = html.replace("</head>", debug + "</head>")

out = root / "_research" / "_inline-preview.html"
out.write_text(html, encoding="utf-8")
print("written", out, len(html))
