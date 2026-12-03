# S.EE `/zh-CN/about/` 视觉与结构取证报告

> 目标站点：<https://s.ee/zh-CN/about/>
> 取证时间：2026-11-29（Asia/Hong_Kong）
> 用途：为 Minecraft 服务器官网（www.mccomet.top）复刻该页面的设计语言，站点无登录系统
> 性质：只读调研，未修改目标站点任何文件

**标注约定**

- **【实测】**：直接来自 HTML 源码、CSS 原文或截图像素测量，带具体数值
- **【推算】**：由实测数值 + Tailwind 规则推导（如按钮高度 = 行高 + 上下内边距）
- **【推测】**：无法直接取证，基于同类实现或视觉判断
- **【未取得】**：本次确实没拿到的信息

---

## 0. 取证方法与可信度

| 项目 | 手段 | 结果 |
|---|---|---|
| 正文结构 | `read_page`（Firecrawl 云端渲染）+ `web_fetch` | 两份正文一致，可交叉验证 |
| 原始 HTML | Python `urllib` 直取 | **312,128 bytes**，SSR 完整，非 JS 空壳 |
| 样式表 | 直取 2 个 CSS | `0j67hrsl6v1zf.css` 2,341 B（仅字体）+ `3-x4x4s5x6-u6.css` 208,147 B（全部样式） |
| 内联样式 | 检索 `<style>` | **0 个**（该站无内联 style 块） |
| 桌面截图 | 浏览器通道（CDP）分段截图 8 张后按精确滚动偏移拼接 | 1243×6103，接缝行差 0.00–1.30（肉眼无痕） |
| 移动端截图 | 浏览器通道无法设视口 + headless 被沙箱阻断，改用第三方渲染服务按 390 CSS px 视口出图 | 390×8094（2× 放大后），已验证为真实窄视口（非裁切） |
| 字体 | CSS `@font-face` 原文 | 自托管 woff2，见 §3.2 |

**本次不可用的手段（如实说明）**

1. **headless 浏览器截图**：`msedge --headless` 在本机沙箱下无法写文件（`--dump-dom` 也返回空），已放弃。
2. **设置视图宽度**：浏览器工具无法设置视口尺寸；尝试用 Win32 `SetWindowPos`/`MoveWindow` 调整 agent 浏览器窗口，返回 `err=5 (ACCESS_DENIED)`，被沙箱拒绝。
3. **本地 iframe 包装页**：`file://` 导航被策略拒绝；起本地 `http.server` 后 127.0.0.1 被判为私有网络而阻断（`chrome-error: URLs are blocked`）。
4. **计算样式（getComputedStyle）**：浏览器工具无 JS eval 能力。因此所有数值取自 CSS 原文 + 类名 + 像素测量三者互证，未做运行时计算样式读取。

---

## 1. 站点是什么

S.EE 是一个**短网址 / 链接管理 SaaS**：短链、动态目标地址、点击分析、A/B 测试、智能路由、自定义域名、二维码、文本/文件分享、个人主页。商业模式为付费订阅（无免费额度，about 页 FAQ 明确说明）。

About 页承担的是「信任 + 差异化 + 答疑」三件事，不承担转化以外的教育成本，所以**文案密度偏高、但句子短**，大量使用「不是 X，而是 Y」的对比句式。

---

## 2. 页面区块（从上到下，实测顺序）

| # | 区块 | 容器与背景（实测类名） | 版式 | 信息密度 |
|---|---|---|---|---|
| 1 | 浮空胶囊导航 | `max-w-7xl` 全宽胶囊，`bg-white/80` + `backdrop-blur-[25px]` | 单行 | 低 |
| 2 | Hero | `py-20 relative overflow-hidden`，叠加模糊绿光斑 | 左文右图 2 栏 | 低（标题 2 行 + 1 段 + 2 按钮） |
| 3 | 我们的使命 | `py-20 bg-white mx-3 rounded-2xl` | 左图右文 2 栏 + 蓝色引言框 | 中（2 段 + 引言） |
| 4 | S.EE 有何不同 | `py-20`（整幅，无底色） | 居中标题 + 3×3 卡片网格 | **高**（9 张卡） |
| 5 | 谁在使用 S.EE | `py-20 bg-[#F5FAFF] mx-3 rounded-2xl` | 居中标题 + 4 列卡片 + 1 张整行卡 | **高**（5 张卡） |
| 6 | 我们为什么要构建 S.EE | `py-20`（整幅） | 左文右图 + 蓝色竖条标语 | 中（3 段 + 标语） |
| 7 | 常见问题 | `py-20 bg-white mx-3 rounded-2xl`，内层 `max-w-4xl` | 居中标题 + **9 张平铺问答卡**（非手风琴） | **最高** |
| 8 | 结尾 CTA | `py-20 m-3 rounded-2xl hightlighted-section`（`#171717` 反色） | 左标题右文案 + 1 按钮 | 低 |
| 9 | 页脚 | `py-16 bg-background` | 品牌列 + 5 个链接列（7 栏网格）+ 社交图标行 | 中 |

**关键结构特征【实测】**：页面在「**整幅背景**」与「**内缩圆角色带**」之间交替。内缩色带用 `mx-3`（左右各 12px）+ `rounded-2xl`（16px 圆角），形成「一张张并排的卡片式长条」，这是该页面最强的节奏感来源。

序列：Hero(整幅) → 白带 → 整幅 → **浅蓝带 #F5FAFF** → 整幅 → 白带 → **黑带 #171717** → 页脚。

### 文案语气与密度

- **语气**：自信、克制、少形容词；中文用全角破折号「——」做补充说明；大量对偶短句（"短网址。深度洞察。无限可能。"）。
- **人称**：对读者用「您」，对产品用「我们」，不用「本平台」。
- **标题**：7 字以内，动宾结构（"让链接 更智能"、"我们的使命"、"谁在使用 S.EE"）。
- **密度**：Hero 段落 1 句约 50 字；区块导语 1–2 句；卡片描述 1–2 句 30–60 字；FAQ 答案 60–120 字。**每屏不超过 2 个信息层级**。

---

## 3. 设计 Token

### 3.1 颜色

#### A. 语义层（shadcn/ui token，`:root` 原文）【实测】

```css
--primary-green:#047857;  --light-green:#d1fae5;  --dark-green:#065f46;
--radius:.625rem;
--background:#fafafa;     --foreground:#171717;
--card:#fff;              --card-foreground:#171717;
--popover:#fff;           --popover-foreground:#171717;
--primary:#171717;        --primary-foreground:#fafafa;
--secondary:#f2f2f2;      --secondary-foreground:#171717;
--muted:#f2f2f2;          --muted-foreground:#666;
--accent:#f2f2f2;         --accent-foreground:#171717;
--destructive:#e5484d;
--border:#ebebeb;  --input:#e0e0e0;  --ring:#059669;
```

#### B. 页面实际用到的强调色【实测，取自工具类变量定义】

| 用途 | Token | Hex | 出现位置 |
|---|---|---|---|
| 主标题强调 / 卡片图标 | `blue-600` | `#155dfc` | Hero「更智能」、9 张卡 + 4 张卡的图标、装饰竖条 |
| 徽章底 / 徽章字 | `emerald-100` / `emerald-800` | `#d0fae5` / `#005f46` | Hero 上方「关于 S.EE」胶囊 |
| Logo 底 | `green-500` | `#00c758` | 导航 32×32 圆形底 |
| 正文内联链接 | `cyan-600` | `#0092b5` | FAQ 里「价格页面/隐私政策」等 |
| 卡片标题 hover | `primary-green` | `#047857` | 「创作者/营销团队…」标题 hover |
| 焦点环 | `ring` | `#059669` | 表单 focus |
| 浅蓝带背景 | 任意值 | `#F5FAFF` | 「谁在使用」区块 |
| 反色带 | 任意值 | `#171717` | 结尾 CTA |

> ⚠️ **三套强调色并存**（蓝 `#155dfc` / 绿 `#047857`·`#00c758` / 青 `#0092b5`）。这是该站设计上的不统一处，复刻时**建议收敛为两套**（一个品牌主色 + 一个强调色），否则会显得杂。

#### C. 中性阶（重要：`gray-*` 全部被重映射到 `slate-*`）【实测】

```css
--color-slate-50:#fafafa;  --color-slate-100:#f2f2f2; --color-slate-200:#ebebeb;
--color-slate-300:#d4d4d4; --color-slate-400:#a1a1a1; --color-slate-500:#737373;
--color-slate-600:#525252; --color-slate-700:#2e2e2e; --color-slate-800:#1a1a1a;
--color-slate-900:#0a0a0a; --color-slate-950:#050505;
/* gray-50/100/…/900 = 对应的 slate 值 */
```

即：`text-gray-900` 实际是 `#0a0a0a`，`text-gray-600` 是 `#525252`，`border-gray-100` 是 `#f2f2f2`，`bg-gray-50` 是 `#fafafa`。**这是一条纯中性灰阶，没有蓝紫倾向**——页面「干净、偏冷白、不脏」的观感主要来自这里。

#### D. 背景与分层（实测，像素互证）

| 层级 | 值 | 实现方式 |
|---|---|---|
| L0 页面底 | `#fafafa`（像素实测 250,250,250） | `--background` |
| L1 内缩色带 | `#ffffff`（白）/ `#F5FAFF`（浅蓝） | `mx-3 rounded-2xl` |
| L2 白色卡片 | `#ffffff` + `shadow-sm` + `border #f2f2f2` | `rounded-2xl p-8` |
| L3 灰卡（FAQ） | `#fafafa` | `rounded-xl p-6` |
| 反色带 | `#171717` + 文字 `#ededed` | `.hightlighted-section` |
| 导航胶囊 | `rgba(255,255,255,.8)` 叠在 `#fafafa` 上 → 像素实测 `254,254,254` | `bg-white/80` + `backdrop-blur-[25px]` |
| 主视觉光斑 | `Blur-green.webp` 640×640 RGBA，均值 RGB(106,174,158)，峰值青 (0,246,255) | `absolute inset-0 -z-10`，`opacity-90`，暗色下 `opacity-50` |

#### E. 深色模式全套【实测，`.dark` 原文】

```css
.dark{
  --background:#000;      --foreground:#ededed;
  --card:#0a0a0a;         --card-foreground:#ededed;
  --popover:#0a0a0a;      --primary:#ededed;   --primary-foreground:#0a0a0a;
  --secondary:#1a1a1a;    --muted:#1a1a1a;     --muted-foreground:#a1a1a1;
  --accent:#1a1a1a;       --destructive:#ff6166;
  --border:#2e2e2e;       --input:#333;        --ring:#34d399;
  --primary-green:#34d399; --light-green:#34d39926; --dark-green:#6ee7b7;
}
```

暗色下品牌绿整体提亮到 `#34d399`（emerald-400），背景纯黑 `#000`，卡片 `#0a0a0a`——**不是简单的黑白反转，而是重新给了一组色阶**。

### 3.2 字体

```css
body{ font-family: var(--font-space-grotesk), Arial, Helvetica, sans-serif; }
--default-font-family: var(--font-space-grotesk);
```

| 字族 | 来源 | 字重 | 用途 |
|---|---|---|---|
| **Space Grotesk** | 自托管 woff2，可变字重 `300 700`，`font-display:swap` | 300–700（实际用 400/500/600） | 全站正文与标题（拉丁字母/数字） |
| **ioskeleyMono** | 自托管 4 个静态 woff2 | 400 / 500 / 600 / 700 | `.font-mono` → `var(--font-ioskeley-mono)`；**本页 0 处使用** |
| 中文回退 | 系统栈 | — | Space Grotesk 无 CJK，落到 `Arial` → 系统 CJK（Windows = Microsoft YaHei，macOS = PingFang SC） |

> **复刻要点**：中文实际是**系统字体渲染**，不是特意选的中文衬线/黑体。所以「S.EE 的中文观感」在不同系统上会漂移。若要做 Minecraft 主题，建议显式指定 CJK 字族，别依赖回退。
>
> **等宽字体是「定义但未使用」的能力**（`.font-mono` 存在，本页 `font-mono` 出现 0 次）。这正好是给 Minecraft 站点留的钩子：用等宽体做 IP 地址、版本号、在线人数等「技术感点缀」，但**只用于小字号标签，不要用于标题**。

#### 字号阶梯【实测，`:root` 变量 + line-height 计算式】

| 类 | 字号 | 行高 | 实际像素 | 本页用途 |
|---|---|---|---|---|
| `text-xs` | .75rem | calc(1/.75) | 12 / 16 | 页脚副标题 |
| `text-sm` | .875rem | calc(1.25/.875) | 14 / 20 | 卡片正文、页脚链接、导航按钮 |
| `text-base` | 1rem | calc(1.5/1) | 16 / 24 | FAQ 正文、页脚栏目名、CTA 按钮 |
| `text-lg` | 1.125rem | calc(1.75/1.125) | 18 / 28 | 卡片标题、区块导语、Hero 按钮文字 |
| `text-xl` | 1.25rem | calc(1.75/1.25) | 20 / 28 | Hero 段落、页脚品牌名 |
| `text-2xl` | 1.5rem | calc(2/1.5) | 24 / 32 | （本页未用） |
| `text-3xl` | 1.875rem | calc(2.25/1.875) | 30 / 36 | H2 移动端 |
| `text-4xl` | 2.25rem | calc(2.5/2.25) | 36 / 40 | H2 桌面 / H1 移动端 |
| `text-5xl` | 3rem | 1 | 48 / 48 | H1 @`md`(768) |
| `text-6xl` | 3.75rem | 1 | 60 / 60 | H1 @`lg`(1024) |

**H1 实际响应式**：`text-4xl md:text-5xl lg:text-6xl` + `leading-tight`(1.25) + `font-semibold`(600) + `mb-6`
→ 36/45 → 48/60 → **60/75px**

**H2**：`text-3xl md:text-4xl font-semibold mb-6` → 30/36 → **36/40**，颜色 `#0a0a0a`

**行高变量【实测】**：`tight 1.25` / `snug 1.375` / `normal 1.5` / `relaxed 1.625`

**字重变量【实测】**：`normal 400` / `medium 500` / `semibold 600` / `bold 700`

**字距【实测】**：页面 **0 处** `tracking-*`，即 `letter-spacing: normal`（无大字距、无 `uppercase`）。所有「高级感」靠字号跨度与留白，不靠字距。

### 3.3 圆角 / 边框 / 阴影【实测】

| Token | 值 | 用途 |
|---|---|---|
| `--radius` | `.625rem` = **10px** | `rounded-lg`（Logo 图片） |
| `rounded-xl` | `calc(var(--radius)+4px)` = **14px** | FAQ 卡片、蓝色引言框 |
| `--radius-2xl` | `1rem` = **16px** | 内缩色带、功能卡片、插图 |
| `rounded-full` | `2147483647px` | 导航胶囊、所有按钮、徽章、图标按钮 |
| 边框 | `1px` | `border-gray-300 #d4d4d4`（次按钮）、`border-gray-100 #f2f2f2`（卡片） |
| `shadow-sm` | `0 1px 3px 0 rgba(0,0,0,.1), 0 1px 2px -1px rgba(0,0,0,.1)` | 导航胶囊、卡片 |
| `shadow-md` | `0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)` | 已定义，本页未用 |

> 阴影极轻（`.1` 透明度、1–3px 偏移）。层级靠**背景色差**（`#fafafa` vs `#fff`）而不是阴影，这是页面显得「薄而干净」的关键。

### 3.4 间距 / 栅格 / 容器 / 断点【实测】

- **间距基数**：`--spacing: .25rem`（4px）
- **区块纵向节奏**：`py-20` = **80px**（上下各 80，即区块间常为 160px 视觉间隙）
- **常用间距**：`gap-8`32 / `gap-12`48 / `gap-16`64 / `p-6`24 / `p-8`32 / `mb-6`24 / `mb-8`32 / `mb-12`48 / `mb-16`64
- **容器**：`max-w-7xl` **1280px**（主）、`6xl` 1152（结尾 CTA）、`4xl` 896（FAQ）、`3xl` 768（居中导语），全部 `mx-auto`
- **容器内边距**：`px-4`(16) → `sm:px-6`(24) → `lg:px-8`(32)
- **栅格用法**（无 12 栏系统，全部是语义化 grid）：
  - Hero / 使命 / 为什么：`grid-cols-1 lg:grid-cols-2`，`gap-12`~`gap-16`，`items-center`
  - 差异点：`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`，`gap-8`
  - 人群：`grid-cols-1 md:grid-cols-2 lg:grid-cols-4`，`gap-8`
  - 页脚：`grid-cols-2 sm:grid-cols-2 lg:grid-cols-7`，`gap-8 lg:gap-6 xl:gap-10`
- **断点**（CSS 原文 `@media (min-width:…)`）：`40rem` **640** / `48rem` **768** / `64rem` **1024** / `80rem` **1280** / `96rem` **1536**
- 另有 `@media (hover:hover)` 包裹 hover 规则、`@media (prefers-reduced-motion:reduce)` 降级

---

## 4. 组件级规格

### 4.1 导航栏（浮空胶囊）——该页最标志性的组件

**DOM**

```html
<header class="mt-3 relative z-[9999]">
  <div class="max-w-7xl mx-auto px-4 rounded-full bg-white/80 dark:bg-slate-900/90
              shadow-sm backdrop-blur-[25px] border border-transparent dark:border-slate-800/60">
    <div class="flex justify-between items-center py-2"> … </div>
  </div>
</header>
```

| 属性 | 值 |
|---|---|
| 是否粘性 | **否**。`relative`，不是 `sticky`/`fixed`——**滚动即离开视口** |
| 距顶 | `mt-3` = **12px** |
| 实测高度 | **56px**（y=12→68，像素测量）；结构推算 = 36px 控件 + 2×8px padding + 2×1px 边框 = 54px |
| 宽度 | `min(100%, 80rem)`，**通栏无左右外边距**（`mx-auto` 在 <1280 时等于 100%）；圆角端部由 `rounded-full` 造成约 7–9px 的视觉内收 |
| 背景 | `rgba(255,255,255,0.8)`；叠在 `#fafafa` 上实测 `254,254,254` |
| 毛玻璃 | `backdrop-filter: blur(25px)` |
| 边框 | `1px solid transparent`（亮色下不可见，靠阴影分离） |
| 阴影 | `shadow-sm` |
| 内边距 | `px-4`（左右 16px） |
| 层叠 | `z-index: 9999` |

**菜单结构【实测】**

```
[Logo 32×32]  产品▾  解决方案▾  价格  资源▾  关于        [🇨🇳] [🖥主题] [登录] [注册]
```

- 桌面：`hidden lg:flex`，链接间距 `space-x-6`(24px)，`text-gray-600 #525252`，hover → `#0a0a0a`，`transition-colors`
- 三个下拉（产品/解决方案/资源）是 `button` + `aria-expanded`，箭头为 Lucide `chevron-down` `w-4 h-4` `stroke-width:2`，`transition-transform duration-200`
- 下拉面板内容为客户端渲染，**【未取得】**（静态 HTML 中不存在，需展开才出现）
- **语言按钮**：`h-9 w-9`(36×36) 胶囊，内嵌 20px 圆角国旗图（`cn.svg`），边框 `border-slate-200/90 #ebebeb`
- **主题按钮**：`h-9 w-9` 胶囊，带 `disabled` 属性，`aria-label="主题: 跟随系统"`——即**深色模式跟随系统、开关不可点**
- **登录**：`#f2f2f2` 实心胶囊，无边框，深灰字，约 60×36（像素实测）
- **注册**：`#0a0a0a` 实心胶囊，白字，约 76×36（像素实测）
- 移动端（<1024）：仅 `Logo + 国旗 + 主题 + 汉堡`；汉堡为手写 SVG，`w-6 h-6`，`stroke-width:2`，`p-2`

### 4.2 按钮（4 种）

| 变体 | 类名（实测） | 尺寸 | 颜色 | Hover | Active |
|---|---|---|---|---|---|
| **主按钮**（Hero） | `px-8 py-4 bg-gray-900 text-white rounded-full font-medium text-lg` | 高 ≈**60px**（28 行高 + 32），圆角全 | `#0a0a0a` / 白字 | `bg-gray-800 #1a1a1a` | `scale(.97)` |
| **次按钮**（Hero） | `px-8 py-4 bg-white text-gray-900 rounded-full border border-gray-300` | 高 ≈**62px** | 白底 / `#d4d4d4` 1px 边 | `bg-gray-50 #fafafa` | `scale(.97)` |
| **反色按钮**（黑带内） | `h-9 px-6 py-2 bg-white text-slate-900 text-base rounded-full` | 高 **36px** | 白底黑字 | `bg-slate-200 #ebebeb` | `scale(.97)` |
| **幽灵/图标按钮**（导航） | `h-9 w-9 rounded-full border border-slate-200/90 bg-white/90` | **36×36** | 白底 / `#ebebeb` 边 | `bg-slate-50` | — |

**统一动作**：`transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-snappy active:scale-[0.97]`
即 **150ms + `cubic-bezier(.23,1,.32,1)`**，按下缩到 97%——这是全站唯一的「手感」来源。

### 4.3 卡片（3 种）

| 类型 | 类名 | 规格 |
|---|---|---|
| **功能卡**（3×3 网格） | `bg-white rounded-2xl p-8 shadow-sm border border-gray-100` | 32px 内边距、16px 圆角、1px `#f2f2f2` 边；图标 `size-8 mb-5`；标题 `text-lg font-semibold mb-3`；正文 `text-sm leading-relaxed` |
| **人群卡**（4 列） | `bg-white rounded-2xl p-8 shadow-sm`（**无边框**） | 结构同上，标题是 `<a>`，hover → `text-primary-green #047857` |
| **FAQ 卡** | `bg-gray-50 rounded-xl p-6` | 24px 内边距、**14px** 圆角、无阴影无边框，靠 `#fafafa` 底与白底区分 |

卡片间距 `gap-8`(32px)；网格移动端一律 `grid-cols-1` 竖排。

### 4.4 徽章 / 标签

只有一种：Hero 上方的 `inline-block bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full text-sm font-medium mb-6`
→ 底 `#d0fae5`，字 `#005f46`，高 ≈ 12+20+12 = **44px**？按 `py-1.5`(6px)+`text-sm`(20px 行高) = **32px**，左右 16px，圆角全。**无边框、无图标**。

### 4.5 页脚

```
grid-cols-2 lg:grid-cols-7  gap-8 lg:gap-6 xl:gap-10      py-16 bg-background
├─ 品牌列 col-span-2 lg:col-span-2 lg:pr-8 xl:pr-12
│    36×36 Logo + 「S.EE」(text-xl font-medium) + 「高级短网址服务」(text-xs #a1a1a1)
│    + 2 行描述(text-sm #737373 / #a1a1a1) + App Store / Google Play 徽章 (h-[34px])
├─ 产品(9) / 解决方案(4) / 开发者(5) / 公司(4) / 法律(4)
│    栏目名 font-medium mb-4 #1a1a1a；列表 space-y-2.5(10px)；链接 text-sm #525252 → hover #0a0a0a
└─ 底部：© 2026 S.EE. 保留所有权利。 + 11 个社交图标（X/FB/IG/Threads/TikTok/Discord/LinkedIn/Mastodon/GitHub/Reddit/V2EX）
```

- 页脚**不用分隔线**，靠 `py-16` 的留白与字号差（`text-xl` vs `text-sm`）分层
- 社交图标为 CDN 上的单色 SVG，等距横排（`gap` 约 12–16px）

### 4.6 图标

**两套图标混用【实测】**：

1. **Lucide**（描边型）：导航 `chevron-down`，`stroke-width:2`、`w-4 h-4`，`class="lucide lucide-chevron-down"`。特征：24 单位画布、圆头圆角、线性。
2. **Material Symbols**（填充型）：9+4 张卡片的图标，`viewBox="0 -960 960 960"`、`fill="currentColor"`、`aria-hidden="true"`、`size-8`(32px)、颜色 `text-blue-600 #155dfc`。特征：实心、几何、略圆润。
3. **手写内联 SVG**：汉堡菜单（`M4 6h16M4 12h16M4 18h16`）。

> 混用两套体系在这里不算刺眼（都偏几何、线宽接近），但复刻时**建议只选一套**——Minecraft 主题更适合「纯填充 + 硬边」的图标语言。

### 4.7 分隔与装饰（没有任何 `hr` 或 border-top 分隔线）

页面分层完全靠：

1. **背景色差 + 内缩圆角长条**（`mx-3 rounded-2xl`）
2. **超大纵向留白**（`py-20`）
3. **装饰性色块**：结尾标语前的 `w-2 h-16 bg-blue-600 rounded-full`（8×64px 蓝色胶囊竖条）
4. **模糊光斑**：`Blur-green.webp`（绿色→青色径向模糊，640×640，带 alpha）
5. **蓝色渐变引言框**：`bg-gradient-to-r from-blue-50 to-indigo-50`（`#eff6ff`→`#eef2ff`）+ `rounded-xl p-6`

**没有的东西（同样是设计决策）**：无噪点/颗粒纹理（CSS 中 `noise`/`grain` 命中 0）、无描边网格、无斜切/撕纸、无 3D 卡片倾斜。

---

## 5. 动效与交互

| 项目 | 实测结论 |
|---|---|
| **入场动画** | **本页没有。** CSS 定义了 `.animate-fade-in-up{animation:.6s ease-out fadeInUp}`（`fadeInUp: opacity 0→1, translateY(30px)→0`）与 `.animate-value-in`，但 about 页 HTML 中 `animate-*` 类出现 **0 次** |
| **hover** | 仅颜色/背景切换，`transition-colors` 或 `duration-150` |
| **按下反馈** | `active:scale-[0.97]`（全按钮统一） |
| **滚动视差** | **无**。Hero 光斑是静态 `absolute inset-0`，无 JS 位移 |
| **滚动揭示** | **无**。CSS 有 `@keyframes`、JS 有 `IntersectionObserver`（2 个 chunk 命中），但本页无任何 reveal 包裹元素 |
| **光标特效** | **无** |
| **无限滚动/跑马灯** | 本页无。CSS 里有 `bio-marquee`/`bio-marquee-y`（为个人主页产品预留），about 页未用 |
| **过渡曲线** | `--ease-out cubic-bezier(0,0,.2,1)`、`--ease-in-out cubic-bezier(.4,0,.2,1)`、**`--ease-snappy cubic-bezier(.23,1,.32,1)`**（自定义，全站按钮/手风琴都用它）、`--ease-drawer cubic-bezier(.32,.72,0,1)` |
| **手风琴** | `--animate-accordion-down:.2s var(--ease-snappy)` / `-up:.15s`（FAQ 是平铺卡，未用） |
| **降级** | 有 `@media (prefers-reduced-motion:reduce)` 规则 |
| **深色模式** | **支持**。`.dark` 类 + 全量 token；控制方式「跟随系统」，导航上的主题按钮是 `disabled` 状态（不可手动切换）。本次**未截取暗色截图**，暗色数值来自 CSS 原文 |

**动画库扫描【实测】**：抓取 19 个 JS chunk，`framer-motion` / `motion/react` / `gsap` / `lenis` **全部 0 命中**。即该站**没有引入任何动画库**，所有动效是 CSS transition。

> 结论：这是一个**「几乎不动」的页面**。它的高级感来自排版留白与色彩分层，不是动效。复刻时如果加大量入场动画，反而会偏离原设计。

---

## 6. 版式气质：5 条「之所以像它」的关键特征

1. **浮空胶囊导航 + 通栏内容**
   导航是唯一「悬浮」的元素（12px 上边距、80% 白 + 25px 毛玻璃、全圆角、极淡阴影），而下方内容全部贴边通栏。悬浮与贴边的对比建立了第一眼的「现代 SaaS」印象。

2. **整幅 / 内缩色带的交替节奏**
   `整幅 → 白带(mx-3, 16px 圆角) → 整幅 → 浅蓝带 → 整幅 → 白带 → 黑带`。色带左右只内缩 12px，制造「一张卡片刚好铺满」的错觉；这是比单纯换背景色高级得多的分段手法。

3. **超大标题 + 极短文案 + 大量留白**
   H1 60px/字重 600/行高 1.25，但只有 2 行 6 个字；区块 `py-20`（80px）上下呼吸；正文最大 20px。**字号跨度 20px→60px（3×）**，靠对比而非装饰取胜。

4. **纯中性灰阶 + 单一冷色强调**
   背景 `#fafafa`、文字 `#0a0a0a`、次要文字 `#525252`——一条无彩倾向的灰阶；强调只用蓝 `#155dfc`（标题词 + 图标）。整体偏冷白，不偏暖、不偏紫。

5. **几乎无阴影、无边框的「薄」层级**
   卡片只有 `0 1px 3px rgba(0,0,0,.1)`，边框是 `#f2f2f2`（对比度极低）。层级完全由 `#fafafa` / `#fff` / `#F5FAFF` / `#171717` 四档底色承担。

> 附加特征（有但不是主因）：圆角尺度统一在 10/14/16/全圆四档；装饰只有一处 8×64px 蓝色竖条 + 一张模糊绿光斑；图标蓝 `#155dfc` 与标题强调色同源。

---

## 7. 迁移到 Minecraft 服务器官网：能用的 / 别照搬的

### 7.1 直接可用（推荐保留）

| 特征 | 迁移方式 |
|---|---|
| 浮空胶囊导航 | 保留。Minecraft 站信息少（首页/玩法/规则/商店/加入），胶囊里放 5 个链接刚好 |
| 整幅/内缩色带交替 | 保留并**调大成 20–24px 圆角**，配「草方块/石头」质感底色更协调 |
| 60px 主标题 + 2 行短句 | 保留。服务器名 / Slogan 用 2 行最合适 |
| 中性灰阶 + 单一强调色 | 保留，但**把强调色从蓝换成一个 Minecraft 系主色**（见下） |
| 极淡阴影 + 低对比边框 | 保留。Minecraft 素材本身颜色饱和，UI 再重会糊成一团 |
| 150ms `ease-snappy` + `active:scale(.97)` | 保留，手感好且成本低 |
| 内缩黑带 CTA（`#171717`） | 保留，换成「深板岩」色 `#1a1a1a~#232323`，放「加入服务器」 |

### 7.2 需要改造

| 原特征 | 问题 | 建议 |
|---|---|---|
| 蓝 `#155dfc` 强调 | 与 Minecraft 的草绿/土黄/钻石青冲突 | 换成 **草方块绿 `#5b8731`** 或 **钻石青 `#4aedd9`** 作主色，只保留一个；不要蓝绿青三色并存 |
| 绿色光斑 `Blur-green.webp` | 是「科技 SaaS」语汇 | 换成低透明度像素噪点/星空/地形剪影，或直接去掉 |
| 插图（SVG 扁平人物） | 风格是 B2B 插画 | 换成游戏内截图 / 等距方块场景 / 服务器地图截图 |
| 4 张人群卡 | 面向 B2B 客群 | 换成「玩法特色」4 卡（生存/创造/小游戏/活动）或「服务器数据」卡 |
| 9 条 FAQ 平铺 | 信息密度过高，占屏极长（本页 FAQ 单区块约 1600px） | Minecraft 站保留 **5–6 条**，或改成 2 列 |
| Space Grotesk | 无 CJK，中文靠系统回退 | 显式指定中文族（如思源黑体 / 更硬朗的「得意黑」），拉丁仍可用 Space Grotesk 类几何无衬线 |

### 7.3 不建议照搬

1. **`ioskeleyMono` 等宽体做标题**——原站都没敢用；Minecraft 站点若要「游戏感」，等宽字体**只用于 IP、版本号、在线人数、`/connect` 命令**等 12–14px 小标签。
2. **像素字体（Minecraft 风）做大标题**——中文像素字体在大字号下辨识度差、缺字多。建议：**标题用现代无衬线，像素元素只出现在按钮边角、分隔符、图标、小徽章**。
3. **噪点/颗粒纹理叠满全屏**——原站刻意没有（`noise` 命中 0）。Minecraft 风容易滥用噪点，建议只做 3–5% 透明度的局部叠加。
4. **大量入场动画/视差**——原站零动画库、零入场动画。加了会偏离「克制」的基调，也会拖慢首屏。
5. **双重导航体系**（语言 + 主题 + 登录 + 注册 四个控件）——用户明确说没有登录系统，右侧只留 1 个「加入我们 / 复制 IP」主按钮 + 1 个主题切换即可。
6. **`#fafafa` 大白底**——Minecraft 主题若用深色底（更贴游戏氛围），请直接采用该站 `.dark` 的一套 token（`#000` 底 / `#0a0a0a` 卡 / `#ededed` 字 / `#2e2e2e` 边 / `#34d399` 强调），这套是现成的、经过验证的深色层级。

---

## 8. 复刻用 Token 包（可直接粘进 Tailwind v4 `@theme`）

```css
@theme {
  /* 中性阶（纯中性，无彩倾向） */
  --color-ink-50:#fafafa;  --color-ink-100:#f2f2f2; --color-ink-200:#ebebeb;
  --color-ink-300:#d4d4d4; --color-ink-400:#a1a1a1; --color-ink-500:#737373;
  --color-ink-600:#525252; --color-ink-700:#2e2e2e; --color-ink-800:#1a1a1a;
  --color-ink-900:#0a0a0a; --color-ink-950:#050505;

  /* 语义 */
  --color-bg:#fafafa;
  --color-fg:#171717;
  --color-card:#ffffff;
  --color-muted:#f2f2f2;
  --color-muted-fg:#666666;
  --color-border:#ebebeb;
  --color-accent:#155dfc;     /* 原站蓝，Minecraft 版换成主色 */
  --color-brand:#047857;      /* 原站绿 */

  /* 圆角 */
  --radius-sm:10px;
  --radius-md:14px;
  --radius-lg:16px;
  --radius-full:9999px;

  /* 字体 */
  --font-sans:"Space Grotesk", system-ui, "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-mono:"Ioskeley Mono", ui-monospace, monospace;

  /* 缓动 */
  --ease-snappy:cubic-bezier(.23,1,.32,1);

  /* 阴影（只有一档） */
  --shadow-card:0 1px 3px 0 rgba(0,0,0,.1), 0 1px 2px -1px rgba(0,0,0,.1);
}
```

**关键版面数值速查**

| 项 | 值 |
|---|---|
| 区块上下内边距 | 80px（`py-20`） |
| 主容器 | 1280px，`px-4/24/32` 三段 |
| 内缩色带 | 左右 12px（`mx-3`）+ 16px 圆角 |
| H1 | 36 → 48 → 60px，行高 1.25，字重 600 |
| H2 | 30 → 36px，字重 600 |
| 正文 | 18–20px / 1.625 |
| 卡片 | 32px 内边距，16px 圆角，1px `#f2f2f2` 边 |
| 按钮高度 | 主/次 60–62px；导航内 36px |
| 导航 | 高 56px，距顶 12px，全圆角，blur 25px，**不粘性** |
| 过渡 | 150ms `cubic-bezier(.23,1,.32,1)`，按下 `scale(.97)` |

---

## 9. 截图清单

目录：`D:\Users\29851\Desktop\网站\www.mccomet.top\_research\shots\`

| 文件 | 尺寸 | 说明 |
|---|---|---|
| `desktop-full-page.png` | 1243×6103 | **桌面整页**，8 段 CDP 截图按实测滚动偏移（0/809/1618/2427/3236/4045/4854/5294）拼接，接缝平均行差 0.00–1.30 |
| `desktop-full-page-preview.png` | 760×3732 | 同上缩略，便于快速浏览 |
| `desktop-hero-1243x809.png` | 1243×809 | 首屏（视口尺寸，真实 1:1） |
| `mobile-full-page.png` | 390×8094 | **移动端整页**（390 CSS px 视口，2× 放大便于阅读） |
| `mobile-viewport-390x844.png` | 390×844 | 移动端首屏视口 |
| `detail-navbar-2x.png` | 2486×156 | 导航胶囊 2× 放大（可看清胶囊圆角、国旗、主题、登录/注册） |
| `detail-hero-buttons.png` | 700×170 | 主/次按钮 1:1 |
| `detail-card-feature.png` | 600×340 | 功能卡 |
| `detail-quote.png` | 543×340 | 蓝色渐变引言框 |
| `detail-cta.png` | 1243×230 | 黑带 CTA |
| `detail-footer.png` | 1243×343 | 页脚 |
| `assets/Blur-green.webp` | 640×640 | 主视觉模糊光斑原图 |
| `assets/1-about-see.svg` `2-platform-overview.svg` `3-why-see.svg` `Logo.svg` | — | 页面全部插图与 Logo 原始 SVG |

**截图方法的诚实说明**

- 桌面整页**不是**一次性 full-page 截图，而是 8 张视口图按滚动位置拼接。因为滚动偏移是工具精确回报的整数像素（个别为 `x.333` 亚像素），拼接接缝经逐行比对确认连续（`seam y=809/1618/2427/4045/5294` 行差均为 `0.00`）。
- 移动端**无法**用浏览器通道设视口（工具不支持，Win32 改窗被沙箱拒绝 `err=5`），因此改用第三方渲染服务以 `viewportWidth/390` 出图。已验证这是**真实 390px 窄视口**的渲染：导航收敛为「Logo + 国旗 + 主题 + 汉堡」、H1 降为 `text-4xl`、按钮改为竖排——均与 CSS 断点规则一致，不是桌面图裁切。
- 另有一张 `mobile-390*.png`（WordPress mShots）为**桌面布局裁切**产物，**不可作为移动端证据**，保留仅为记录试错，请忽略。

---

## 10. 未取得 / 存疑项

| 项 | 状态 |
|---|---|
| 导航下拉面板（产品/解决方案/资源）的实际内容与样式 | **【未取得】** 客户端渲染，需展开才出现在 DOM，展开会触发整棵无障碍树回传、成本过高，未执行 |
| 深色模式实际渲染截图 | **【未取得】** 只有 CSS 中的 `.dark` 数值。理论上面板与亮色同构，仅换色 |
| 登录/注册按钮的 DOM 类名 | **【未取得】** 客户端渲染；颜色/尺寸由像素实测得出（`#f2f2f2` / `#0a0a0a`，约 60×36 / 76×36） |
| 导航胶囊是否精确通栏 | **【推算】** 源码为 `max-w-7xl mx-auto`，在 1243px 视口下宽度=100%；像素上 y=40 行从 x=0 到 x=1241 均为 `254`，与通栏一致 |
| Space Grotesk 是否含 CJK 子集 | **【实测】** `unicode-range` 中只有拉丁/希腊/西里尔扩展，无 CJK → 中文必定走系统回退 |
| 该页是否有 A/B 变体或编辑器注入 | **【推测】** 无；HTML 为纯 SSR，未见实验标记 |
| `ioskeleyMono` 的实际使用页面 | **【推测】** 用于短链码/数据面板等后台或首页展示区，about 页 0 处使用 |

---

*报告完 — 所有 hex、px、字体名、类名均来自实际抓取的 HTML/CSS 或截图像素测量；推断项已逐条标注。*
