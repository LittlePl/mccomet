# Comet 陆上彗星 — 存量站点内容清单（Content Inventory）

> 目的：为新官网（www.mccomet.top 重构）做信息架构与文案复用依据。
> 性质：只读盘点，未修改任何被盘点站点。
> 盘点时间：2026-11-29 | 盘点范围：A 主站 `Minecraft_wz/`、B 文档站 `doc.mccomet.top/`、C 两个旁支目录

---

## 0. 盘点对象与规模总览

| 站点 | 路径 | 技术栈 | 规模 |
|---|---|---|---|
| A 主站 | `D:\Users\29851\Desktop\网站\Minecraft_wz\` | 纯静态 HTML + 单文件 CSS + 内联 JS | 6 个 HTML 共 5,245 行；`style.css` 3,117 行；`timeline.css` 579 行 |
| B 文档站 | `D:\Users\29851\Desktop\网站\doc.mccomet.top\` | VitePress 2.0-alpha + Vue 组件 | 115 个 `.md`、7 个一级目录、6 个自定义 Vue 组件、GitHub Actions 自动部署 |
| C1 素材库 | `D:\Users\29851\Desktop\网站\时间线\` | 纯图片归档 | 8 个月份目录 + 1 张 1.4MB 大图 |
| C2 他站源码 | `D:\Users\29851\Desktop\网站\浮林服务器官网源码\` | 静态 HTML + `config.js` 配置化 | 5 个文件（见 §7） |

A 站页面清单与行数：

| 文件 | 行数 | 大小 | 用途 |
|---|---|---|---|
| `index.html` | 1,276 | 62 KB | 首页（重点） |
| `team.html` | 686 | 40 KB | 玩家团体 / 管理组 |
| `donate.html` | 1,057 | 44 KB | 赞助支持 |
| `timeline.html` | 1,855 | 114 KB | 服务器时间线 |
| `404.html` | 291 | 9.7 KB | 404 页 |
| `maintenance.html` | 80 | 2.5 KB | 维护/建设中页 |
| `style.css` | 3,117 | 67 KB | 全站主样式 |
| `timeline.css` | 579 | 13 KB | 时间线专用样式 |
| `原index.html` | — | 135 KB | 历史版本（被 `.gitignore` 忽略，仅存档） |

---

## 1. 服务器身份信息

| 项 | 值 | 出处 |
|---|---|---|
| 服务器名称 | **Comet 陆上彗星**（英文名 Comet，中文名"陆上彗星"） | `index.html:6` `<title>Comet 陆上彗星 - 我的世界群组服务器官网</title>`；`index.html:186` `<h1>Comet 陆上彗星</h1>` |
| 历史名称 | Create top（CT，2022.4.20 起）→ MyCreateGift（MCG，2023.1）→ Comet（2023.1.31 起） | `timeline.html`（2022-04-20、2023-01-07、2023-01-31 三条） |
| 主域名 | `www.mccomet.top`（`CNAME` 文件内容一致，GitHub Pages 托管） | `Minecraft_wz/CNAME` |
| 文档域名 | `doc.mccomet.top` | `index.html:168, 192, 432, 503, 516-517` |
| 游戏地址（按钮写死） | `mcbe.mccomet.top:34004` | `index.html:429` `minecraft://?addExternalServer=Comet 陆上彗星|mcbe.mccomet.top:34004` |
| 游戏地址（状态 API 实际查询） | `z9e.52mc.pro:34004` | `index.html:894` `const serverAddress = "z9e.52mc.pro:34004"` ⚠️ 与上一行不一致 |
| 版本（基岩期） | 1.18.10（一周目开局）→ 1.19（2022.7.1 无损升级）→ 测试服 1.26.20 | `timeline.html` 2022-02-16、2022-07-01；`index.html:205` |
| 版本（转型后） | Java 版最新 **26.2**，支持 Java 1.10–26.2 与"基岩版主流版本"，客户端免装模组 | `index.html:208` |
| 服务端技术栈 | 基岩期：BDS + **LeviLamina / LL3** 插件加载器；转型后：**Paper 核心 + Geyser + Floodgate** | `index.html:206, 346, 208`；`doc.mccomet.top/docs/server/geyser.md` |
| 服务器类型 | **生存 / 群组服 / Java+基岩互通**（原为纯基岩版 BDS 生存服） | `index.html:187, 486`；`docs/server/index.md` |
| 周目状态 | 首页写"生存服三周目现已开放"；文档站写"四周目公测" | `index.html:187` vs `docs/server/servers/main/index.md:1` ⚠️ 口径不一致 |
| 开服时间（脚本口径） | **2023-02-01**（用于"已成立 N 天"正计时） | `index.html:1121` `new Date('2023-02-01T00:00:00')` |
| 开服时间（文案口径） | "创办于 2023 年 2 月，管理层成员均有 4 年以上开服经历"；最早溯源到 2021 年开服经历 | `docs/server/index.md`、`docs/community/organizations/admin/admingroup.md` |
| 一周目存续 | 2022.2–2025.1 共 **1078 天**；二周目 370 天；四周目"2026 年 X 月 X 日"（占位未填） | `docs/server/servers/main/index.md` |
| 主 QQ 群 | **674767893**（群链 `https://qm.qq.com/q/WfAt2eh7u6`、文档站另用 `/q/VYEhk3m96E`、`/q/LQnC78jXSW`） | `index.html:527, 488, 435`；`docs/community/qq-group.md` |
| 内测群 | **1012159294**（Java 互通内测招募） | `index.html:209` |
| Java 私服群 | **785391389**（用于取群头像） | `index.html:457` |
| 联系邮箱 | `createtop@yeah.net` | `index.html:526` |
| 服务器位置 | 中国·江苏；"7*24 运行" | `index.html:528-529` |
| 服主 | Yanda（负责人，"2026 年初正式继任"）、Kongtou（🐮）、YanziHa0、Yhrfi、DanWeiXianYu、Cheyi、无情兰剑、FourWater、MerryGo（机器人） | `team.html:214-354`；`docs/community/organizations/admin/admingroup.md` |
| 公益声明 | "完全的公益服务器，无任何盈利措施，赞助不再获得任何游戏内物品" | `docs/community/finance.md`；`index.html:354` |
| 版权 | `© 2026 Comet Minecraft 服务器. 保留所有权利. Minecraft是Mojang Studios的商标，本站与Mojang和Microsoft没有从属关系。` | `index.html:536`（四个页面均有同一句） |
| 备案号 | **无**（全站 grep `beian/ICP/备案/公网安备` 零命中） | — |
| Slogan | ① "原班人马，倾力打造。" ② "为冒险家们带来快乐，是我们架设 Comet 陆上彗星云服务器群组的初衷。" ③ "打造稳定、清爽、原汁原味的基岩版生存服务器" | ① `docs/.../admingroup.md`；② 同上 + `docs/server/index.md`；③ `index.html:486` |

---

## 2. 现有信息架构

### 2.1 一级导航（A 站，四页共用）

`index.html:163-170`（其余页面仅锚点前缀不同）：

| # | 导航项 | 指向 |
|---|---|---|
| 1 | 首页 | `#home` |
| 2 | 玩家团体 | `./team.html` |
| 3 | 时间线 | `./timeline.html`（时间线页内为 `#time-line`） |
| 4 | 赞助支持 | `./donate.html` |
| 5 | 文档站 | `https://doc.mccomet.top/`（外链新窗口） |
| 6 | 加入服务器 | `#join-us`（时间线页为 `index.html#join-us`） |

### 2.2 首页区块顺序（`index.html`）

| 顺序 | 区块 | 锚点 / class | 行号 | 内容要点 |
|---|---|---|---|---|
| 0 | 加载遮罩 | `#siteLoader` | 136-143 | 4 个方块跳动 loading |
| 0 | 装饰层 | `.bg-decoration` ×7、`.minecraft-bg`、`#fallingBlocks` | 145-154 | 像素网格 + 飘落方块 |
| 1 | 顶栏 | `header#header` → `nav.navbar` | 156-178 | Logo + 6 项导航 + 汉堡菜单 |
| 2 | Hero | `section#home.hero` | 180-197 | 徽章"正在获取服务器状态…"、大标题、副标题、两个按钮 |
| 3 | 重要公告 | `section#announcement` | 199-213 | 单张公告卡（转型通知，2026-08-01，署名 Yanda） |
| 4 | 实时服务器状态 | `section#server-status` | 217-256 | 运行指示灯 + 在线玩家 / 最大容量 / 游戏版本 + MOTD |
| 5 | 服务器风采（图集） | `section#gallery` | 258-322 | 10 张轮播图 + 左右箭头 + 10 个指示点，3s 自动播放 |
| 6 | 服务器特色 | `section#features` | 326-391 | 6 张特色卡 + "前往 KLPBBS 宣传帖"卡 |
| 7 | 精彩视频 | `section#videos` | 395-419 | B 站 iframe（BV1jfZHBvEEb）+ "前往 B 站主页"卡 |
| 8 | 加入 Comet | `section#join-us` | 423-449 | 加入文案 + 3 个按钮（启动游戏/进服步骤/加 QQ 群）+ 群二维码 |
| 9 | Java 子服推广 | `section#subserver` | 453-474 | Java 私服 2.0 文案 + 群头像 + 2 按钮 + 背景图 |
| 10 | 页脚 | `footer` | 478-539 | 4 列（简介/快速链接/推荐服务器/联系我们）+ 正计时 + 版权 |
| 11 | 返回顶部 / 通知容器 | `#backToTop`、`#notificationContainer` | 541-545 | — |

### 2.3 玩家团体页（`team.html`）

| 顺序 | 区块 | 行号 | 内容 |
|---|---|---|---|
| 1 | 优秀玩家（`#server-team`） | 77-199 | 8 位玩家卡：头像（QQ 头像 API）+ 昵称 + 角色 + 一段人物小传 + 社交图标 |
| 2 | 服务器管理组（`#admin-group`） | 201-355 | 9 张管理卡：职责 + ID + 联系方式 + 小传（含 7x24 查服机器人 MerryGo） |
| 3 | 返回官网按钮 | 359-363 | — |
| 4 | 页脚 | 367-417 | 同首页 |

玩家名单：xbh6661800、凯露酱、审判、鸡蛋、RYD、玛丽安、阿兴、神楽七奈。
管理组名单：Yanda、Kongtou、Cheyi、无情兰剑、YanziHa0、Yhrfi、DanWeiXianYu、MerryGo、FourWater。

### 2.4 赞助支持页（`donate.html`）

| 顺序 | 区块 | 行号 | 内容 |
|---|---|---|---|
| 1 | 赞助引导（`#donate`） | 419-450 | "为什么需要赞助？"+ 4 条用途清单（服务器租赁 / 插件升级 / 活动奖励 / 支持创作） |
| 2 | 左栏：赞助方式 | 455-486 | 微信 + 支付宝收款码，备注"昵称+留言"，10 元以上显示留言，24h 内审核 |
| 3 | 左栏：赞助指南 | 487-500 | 4 步编号列表 |
| 4 | 右栏：赞助统计 | 505-524 | 总金额 / 赞助人数 / 最新赞助（由 `donors.json` 计算） |
| 5 | 右栏：赞助等级 | 526-549 | 钻石（≥100）/ 黄金（50-99）/ 白银（10-49） |
| 6 | 右栏：赞助列表 | 551-582 | 按金额/时间排序 + 搜索框 + 列表 + 加载更多 |
| 7 | 右栏：常见问题 | 584-604 | 4 条 FAQ（福利、留言展示、到账确认、财务公开） |
| 8 | 返回按钮 + 页脚 | 611-670 | — |

### 2.5 时间线页（`timeline.html`）

结构为「章节标题 + 9 个主日期节点 + 66 条带日期的细事件」。章节标题依次：

1. 梦开始的地方（111）
2. 萌芽的生长（219）
3. 并不总是顺利（403）
4. 立足、发展、不断探索（442）
5. 天塌了！（647）
6. 沉住气（748）
7. 友谊的结盟（838）
8. 反骨（1019）
9. 走向正轨（1061）
10. 蒸蒸日上（1109）
11. 收尾区块 `#time-line-end`「故事还在继续」（1292-1300）："您已经看完了目前编写出的所有内容！后续内容我们正在尽力编写中，敬请期待！"

9 个主日期节点（`h2.main-heading`）：2022-02-16 / 2022-04 / 2022-05-01 / 2022-08 / 2022-08-17 / 2022-09-10 / 2023-01-07 / 2023-01-31 / 2023-07-31。

### 2.6 404 / 维护页

- `404.html`：复古相框图片（`assets/images/Kongtou.png`）+ `✦ 网页不存在！✦` + 随机梗语录（7 条，主角是"🐮"）+ "带我回官网"按钮 + 背景大字 "4 0 4" + 小字 "vintage frame · lost comet"。
- `maintenance.html`：安全帽图标 + "网站建设中" + "谢谢你的访问！网站还在建设中，敬请期待！" + 返回按钮。
- 两页均**无导航栏、无页脚**，是纯独立页。

### 2.7 文档站信息架构（B）

顶栏 `nav`（`.vitepress/config.mjs:44-61`）：

| 导航项 | 类型 | 目标 |
|---|---|---|
| 主页 | 直链 | `/` |
| 总览 | 直链 | `/server/`（activeMatch `/server/|/community/`） |
| 新手入门 | 直链 | `/getting-started/` |
| 功能手册 | 直链 | `/manual/plugins/menu` |
| 档案馆 | 下拉 4 项 | 服务器活动 `/archive/activity/cdk`、服务器地标 `/archive/warps/`、物品图鉴 `/archive/items/`、历史周目 `.../main-1.md` |
| 服规 | 下拉 4 项 | 玩家守则 `/admin/rules`、黑名单违规介绍 `/admin/server-rules`、违规处理 `/admin/manage`、举报与申诉 `/admin/report` |

侧边栏 3 套（`config.mjs:63-277`）：
- `/`（首页组）：欢迎 / 新手入门（2）/ 服务器总览（子服务器 2 + 资源包 / 插件基础 / 互通基础 / 备份系统 / 相关链接）/ 社区与运营（QQ群、官方组织 3 类、玩家组织、赞助与财务、参与建设）/ 服务器规则（5）
- `/manual`：游戏内功能（基础功能 5、经济与商店 4、日常玩法 4、便捷工具 5、玩家交流 2）+ 网页功能（世界地图）+ 玩家系统（登录、账户互通）
- `/archive`：服务器活动（兑换码 14 期 + 旧版 + 玩家贡献 2 + 靶场 + 撕逼大会 + Special Week）/ 服务器地标 4 / 服务器物品 12 件 + 材质 ID / 历史周目（生存 3 + 空岛 3）/ 已关停服务器（模组、空岛、枪战 8 篇）

文档站 `docs/` 目录与文件数（共 115 个 md + 2 个图片）：

| 目录 | 文件数 | 内容 |
|---|---|---|
| `admin/` | 6 | `rules.md` 玩家守则、`server-rules.md` 黑名单违规、`manage.md` 违规处理、`report.md` 举报申诉、`admin-rules.md` 管理员守则、`playerleave.md` 退群说明 |
| `archive/activity/` | 3+17 | cdk 14 期 + 旧版 + 玩家贡献 2 + 简介；sibipvp、spweek |
| `archive/items/` | 13 | 12 件自定义物品 + `customitems-id.md` |
| `archive/servers/` | 21 | history（生存 3 周目、空岛 2 周目）、cge 枪战 10 篇、is、mod |
| `archive/historypage/manual/` | 26 | 旧版手动整理：bot 3 篇 + 插件 23 篇（含 `img/nounion.png`） |
| `archive/warps/` | 1 | `kongtou-shootrange.md` |
| `community/` | 9 | `qq-group.md`、`finance.md`、`contribute.md`、organizations（管理员组/创作者/玩家组织/税收组） |
| `getting-started/` | 3 | `index.md`、`first-steps.md`、`quickstart.md` |
| `manual/` | 6 | account（登录、账户互通）+ plugins（菜单、传送、经济、村民优化） |
| `server/` | 14 | index、geyser、backup、plugins、resources（+musicdisc）、link、help（sv/wt/wangzhan）、servers/main、servers/java |
| 根 | 1 | `index.md`（VitePress home 布局 + SponsorList 组件 + 3 位赞助者硬编码） |

文档站主页结构（`docs/index.md`）：hero（"Comet 文档站 / 服务器知识库" + 3 按钮）→ 4 张 features 卡（了解服务器 / 功能指南 / 档案馆 / 管理条例）→ `## 我们的支持者` + `<SponsorList>` → style 变量 `--vp-home-hero-name-color: #2c4a8b`。

⚠️ 侧边栏 115 条链接中 **21 条无对应文件**（点开即 404）：`/manual/plugins/*` 12 条（guild/land/plot/shop/systemshop/stock/sign/task/playertitle/cdk/coreprotect/sort/fishing/sidebar/voicechat/chatcolor/webmap 中大部分）、`/archive/warps/{zhaoge-airport,city,kongtou-garden}`、`/archive/activity/shootrange.md`。这是新站迁移时必须清理的死链。

---

## 3. 可复用文案（关键句摘录，非全文）

### 3.1 欢迎语 / Hero

- 标题：`Comet 陆上彗星`（`index.html:186`）
- 副标题（`index.html:187`）：
  > 我的世界国际基岩版服务器
  > **生存服三周目现已开放** - 利用求生的智慧，与其他玩家一同逃出困境、搜寻物资，最终踏入生存之道
- 按钮：`立即加入` / `服务器文档站`
- 页脚简介（`index.html:486`）：
  > Comet（陆上彗星）是基于 Minecraft 基岩版环境（BDS）运维的云服务器群组。我们设置有生存服务器、小游戏服务器等，以丰富玩家的游戏体验，但我们仍然以打造稳定、清爽、原汁原味的基岩版生存服务器为主。
- 定位（`docs/server/index.md`）：
  > **基于原版玩法和插件辅助的纯生存服务器、以休闲、建造、探索、战斗与社区活动为主。**
  > ……我们由衷期盼，Comet 能成为每位玩家心中安放热爱与闲暇的一方乐土。
- 管理组简介（`docs/.../admingroup.md`）：
  > 我们是一个志趣相投的群体。服务器已稳定运营3年余，运营团队已合作4年余…… **原班人马，倾力打造。**

### 3.2 特色玩法（首页 6 张卡，`index.html:337-379`）

| 标题 | 可复用句 |
|---|---|
| 特殊出生点 | "首次加入服务器的玩家，将出生在**深黑古城**。这一设定既能有效筛选恶意玩家，也让开局充满挑战性。" + "每周目换档前都会开启一次投票活动，而这个极具特色的出生点，正是由玩家们投票选出的。" |
| 功能与原版特性健全 | "玩家传送、Xbox 成就、领地系统、领地飞行、移动光源、自动钓鱼……使用 BDS 与 LeviLamina，支持所有原生特性，手机电脑都能加入。" |
| 经济系统与商店 | "金币作为主要货币，可通过回收物品获得；玩家可自由交易、创建店铺……**禁止一切 RMT（真实货币交易）行为**。" |
| 联盟系统 | "联盟成员享受公会锚点、公会存款、团队免伤；联盟名显示在头顶与聊天栏；联盟等级需盟友共同贡献。" |
| 开放自由 | "开放抄家、PVP 等游戏内冲突；没有条条框框……怎么玩由玩家说的算。若不想资产被掠夺，可花经济创建领地。" |
| 特色资源包 | "配备背景音乐包与唱片包，音乐由社区举荐……进服需下载约 50MB 资源包，对玩法完全没有影响。" |

四周目新增玩法（`docs/server/servers/main/index.md`，文案质量高于首页，建议直接复用）：
> 您不再出生于地下 y 轴 -52 的深黑古城，而是落在地表一座废弃机场的跑道上：雪原一路铺到视平线尽头……我们称之为**冰河纪元**——在主世界的寒冷群系，您会逐渐陷入冰冻状态……唯有**皮革头盔、外套或护腿**，以及**较高等级的光源**，能让体温慢慢回来。
> 严格说来，这里并没有什么所谓的主城——主城只是那些担心玩家去路的服务器编造的童话。

### 3.3 加入步骤

首页（`index.html:426`）：
> 使用手机或电脑，输入群号或扫码加入QQ群，阅读群公告，即刻获取服务器IP端口。
> 准备好开始你的冒险了吗？立即加入我们，与其他的冒险家一起，探索，创造，征服这个神奇的世界！

文档站 5 步（`docs/getting-started/index.md`）：
1. 加入 QQ 群（群号或扫码，进群途径见官网）
2. 获取服务器 IP 端口（找以 `❗IP请查看这里！` 开头的置顶群公告）
3. 启动我的世界（登录 Xbox 账号；版本不宜过旧）
4. 添加服务器（Java：`IP:端口`；基岩：名称、IP、端口分开填）
5. 进入服务器并注册账户（首次进入自动弹密码设置界面）

版本与账号门槛（同上）：
> 服务器开启了**正版验证**，若您没有正版账户，将无法使用电脑加入，仅能通过手机等终端的基岩版加入。
> 基岩版玩家需要登录 **Xbox 账号**才能加入。

为何必须进群（`docs/server/help/sv.md`，4 条理由，可直接做 FAQ）：
> 1. 配合白名单系统使用，防止开小号破坏体验；2. 便于管理与约束玩家行为，防熊服；3. 便于通知 IP 变更、更新日志与活动；4. 筛选快餐式玩家。
> *这很简单呀，这很难么？*

### 3.4 规则条目（A 站几乎没有，B 站齐全）

`docs/admin/rules.md` 骨架：
- 服务器定位："基于插件的 生存/模组/空岛/枪战 服，休闲/养老/娱乐。服务器为全公益服务器，不包含任何充值内容。"
- 游玩准则："玩家在服务器内的所有行为均为个人自主行为，不代表服务器立场。"
- 游玩须知 6 条（含"不包容人身攻击、辱骂、恶意、违法"；"我们保留踢出、封禁、删除玩家数据的权利"）
- 玩家纠纷处理指引：请勿在主群宣泄 → 优先私下交流（"可先联系联盟盟主，这一步通常能解决 **90%** 的日常争端"）→ 与管理组沟通（"仅采信临时小群内提交的完整证据"）
- 行为规范：堵出生点、逼迫他人、刷物品、矿透直接封禁；高空流水/岩浆、通天柱、大面积围墙属违规
- 特殊内容：大型红石生电必须报备；严禁越出主世界 50w / 下界 15w 坐标
- 财产相关：服务器原因损失会补偿，玩家间盗窃/破坏不予处理

`docs/admin/server-rules.md`（黑名单违规介绍）分 4 类，可做"红线清单"：账号/安全（共享账号、批量注册、非正版、第三方启动器、抓包、改端、黑号、攻击节点）、经济系统（刷货币、哄抬物价、BUG 刷物品、RMT、收购违规物品）、红石与建筑（未报备大型设施、无限脉冲、50w 外建造、高空流水岩浆、涉政涉密涉黄赌毒）、插件与资源（私改插件、恶意资源包、无脑刷区块、卡崩服务器）。

进群与群管理（`docs/community/qq-group.md`）：QQ 等级 ≥15 级、需说明来源、24h 内审核、不活跃清理、群昵称格式 `QQ昵称（游戏名）`、群头衔 ≤6 字符、退群会被 Bot 公示并收到"慰问信"。

### 3.5 团队 / 管理组

- 玩家卡句式（`team.html:91-97`）：`角色标签` + 2-4 句带梗的小传 + QQ/B站/邮箱图标（点击复制）。
  - 例："服务器元老级玩家，是服务器老牌公会[只因]的创始人（因服务器的鸡叫声音很特殊，所以叫这个名字）……"
- 管理卡句式（`team.html:214-222`）：`职责列表`（如"服务器负责人、服主、插件管理、服务器宣传"）+ 名字 + 社交 + "自 20XX 年接触开服 / 2023 年共同运营 Comet 至今" 的资历句。
- 机器人介绍可复用（`team.html:336`）：
  > 在服务器中充当机器人的角色，7x24 小时不间断为群内玩家提供查服与白名单服务，可实时查询在线玩家列表、服务器 TPS 等信息……人家全年无休很累的，平时请不要私信骚扰她。

### 3.6 捐赠档位与说明

| 档位 | 门槛 | 出处 |
|---|---|---|
| 钻石赞助者 | 100 元以上 | `donate.html:529-535` |
| 黄金赞助者 | 50-99 元 | `donate.html:536-541` |
| 白银赞助者 | 10-49 元 | `donate.html:542-547` |

说明句（`donate.html:428-429, 480-484, 588-601`；`docs/community/finance.md`）：
> 服务器的运行需要服务器租赁、维护等费用。你的每一份赞助都将用于服务器的维护与支持我们创作……所有赞助金额将公开透明地用于服务器运营。
> 10 元以上可显示留言 · 24h 内审核显示
> 赞助后福利：所有赞助者可私聊群主定制群头衔，除此之外无任何影响平衡的奖励，纯属支持服务器运营。
> 我们是**完全的公益服务器**……在 Comet 二周目里，我们完全剔除了所有充值入口和广告，玩家赞助将不再获得任何物品。
> 赞助福利表：群头衔定制（≤6 字）｜赞助金额 ≥10 元，名字永久展示在官网赞助页与文档站主页。
> 财务公开：`https://www.kdocs.cn/l/ctLdxYDpCWw1`（财务报表）；`https://web.wps.cn/wo/sl/v33AdR9J?...`（服主缴费台账，每月第二周周末缴纳，@Yanda 统筹）

赞助指南 4 步（`donate.html:490-493`）：扫码 → 输入金额（≥10 元可显示留言）→ 备注"昵称 + 想说的话"（例：`彗星玩家_祝服务器越来越好`）→ 支付后管理员审核，自动展示在赞助榜。

### 3.7 时间线大事件（从 66 条中选 24 条，格式：时间 — 标题 / 一句话）

| # | 时间 | 事件 |
|---|---|---|
| 1 | 2022-02-16 | **梦开始的地方**：Yanda 在 B 站刷到免费开服视频入坑；当天与同学 Kongtou 建群，一周目存档创建（1.18.10） |
| 2 | 2022-02-17 | 服务器第一条公告诞生，记录 IP、端口、在线人数、配置（磁盘/内存/双核） |
| 3 | 2022-02-24 | 引入 **LiteLoaderBDS**，服务器首次获得插件能力 |
| 4 | 2022-04-20 | 服务器得名 **Create top（CT）**，由成鱼头提出并设计群头像 |
| 5 | 2022-04-23 | 第一个域名 `mc-create.top` 注册 |
| 6 | 2022-05-01 | 从面板服迁至 **VPS**，标志 CT 服务器正式成立 |
| 7 | 2022-05-05 | 第一次熊服事件（出生点建筑群被炸/烧），完善日志与反作弊并成功回档 |
| 8 | 2022-06-07 | FourWater 首次进服，后成为管理中坚 |
| 9 | 2022-07-01 | 首次版本升级（1.18 → 1.19），三小时无损完成 |
| 10 | 2022-08-12 | 服务器 BOT 首次在群聊发言，成为自助白名单与群服互通的基础 |
| 11 | 2022-08-13 | 环境资源包实装；"服务器的鸡叫被改为了坤叫" |
| 12 | 2022-08-17 | **天塌了！** 服务商升级未通知，全部数据被写 0 永久丢失，管理组沉寂半月 |
| 13 | 2022-09-10 | 更换服务商重开，凭本地测试存档复活，但存档回退到 5 月；此后建立云端备份制度 |
| 14 | 2022-11-12 | 上线公会系统，玩家活跃度回暖 |
| 15 | 2023-01-07 | **停服危机**：服务商坐地起价（80 → "第一个月 80"），与 MG 决定合并 |
| 16 | 2023-01-12 | MCG 新设大厅服，成为跨服枢纽 |
| 17 | 2023-01-15 | MG 周年庆，诞生第一张**一周年合照** |
| 18 | 2023-01-31 | **反骨**：Kongtou 发装备风波 → Xiaoyou 发难 → 合作破裂，Cheyi 召集成立 **Comet 陆上彗星**，沿用 CT 生存服数据 |
| 19 | 2023-02 | Comet 空岛服务器一周目开设 |
| 20 | 2023-03-17 | 生存服改名 **Comet 生存服务器**，承诺 MCG 玩家数据不丢失 |
| 21 | 2023-04-30 | 负责人 Cheyi 对 CT/MG/MCG 全体玩家公开致歉 |
| 22 | 2023-07-03 | 第一个活动 **撕逼大会** 举办，一周后办第二届 |
| 23 | 2023-07-24 | **枪战服务器**开服试运行（"先锋测试"），沙漠地图 |
| 24 | 2023-07-31 | 新主城 **朝歌国际机场**竣工（首席建筑师 YanziHa0，数百万方块，服务器最大单体建筑） |
| 25 | 2023-10-11 | 第一篇宣传帖发布在苦力怕论坛（"全文由 Yanda 亲自操手，未借助任何 AI"） |
| 26 | 2024-01-28 | 空岛服进入二周目并换新主城，承诺免费无条件迁移 |
| 27 | 2024-02-09 | **炸炸炸服务器**除夕夜限时开放 |
| 28 | 2024-02-16 | 枪战服开创"游戏玩法"纪元（开局自选模式） |
| 29 | 2024-04-05 | 枪战服"三地交融"地图上线（Java 版建筑模组制作后导入），带来"死亡混战"玩法 |

> 说明：时间线内容止于 2024-04-05，2024 年 5 月 — 2026 年（含基岩→Java 转型、四周目公测）**完全空白**，需新站补写。

---

## 4. 数据与接口

### 4.1 服务器状态查询（首页唯一 API）

| 项 | 值 | 出处 |
|---|---|---|
| 接口 | `https://api.mcstatus.io/v2/status/bedrock/{address}`（第三方免费 API，无 Key） | `index.html:896` |
| 查询地址 | `z9e.52mc.pro:34004` | `index.html:894` |
| 轮询 | 首次 `DOMContentLoaded` 后请求；`setInterval(fetchServerStatus, 60000)` 每 60 秒 | `index.html:568-570` |
| 读取字段 | `data.online`、`data.players.online`、`data.players.max`、`data.version.name`、`data.motd.html / .clean`、`data.host`、`data.port` | `index.html:899-951` |
| 渲染位置 | Hero 徽章（在线 x/y 玩家）、`#serverIndicator` 指示灯、`#online-players`、`#max-players`、`#game-version`、`#server-motd` | 同上 |
| 失效降级 | `updateServerOfflineStatus()`：徽章"服务器当前离线"，数值归 0，版本"未知"，MOTD"服务器当前离线，请稍后再试" | `index.html:958-987` |
| 缺失绑定 | JS 会写 `#join-server-host` / `#join-server-port`，但 HTML 中**不存在**这两个元素（死代码） | `index.html:939-943` |
| TPS | **无**。页面未查询 TPS；仅团队页文案提到机器人 MerryGo 可查 TPS | `team.html:336` |
| Chart.js | `index.html:11` 引入 Chart.js 3.7.1，但全站**无 `new Chart(` 调用**（死依赖） | — |

### 4.2 统计数字 / 计数器

- 服务器成立正计时：`serverStartDate = 2023-02-01`，页脚每 1000ms 刷新"陆上彗星服务器已成立 **N 天 N 小时 N 分 N 秒**"（`index.html:1119-1145`；`team/donate/timeline` 底部同样有 `#serverUptime`）。
- 赞助统计：`totalAmount`（金额求和）、`donorCount`（条目数）、`lastUpdate`（最新赞助），数据源 `./data/donors.json`（`donate.html:1010-1014`）。
- 文档站里的历史数字：一周目 1078 天、二周目 370 天、唱片包第 12 版、资源包 41.6MB / 8.0MB、地图"数百万方块"。

### 4.3 数据文件

`Minecraft_wz/data/`：

| 文件 | 内容 | 备注 |
|---|---|---|
| `donors.json` | 3 条真实记录（鸡蛋 ¥17 2026-02-15；BarterMoss63052 ¥32 2026-04-28；HereIsSoil ¥25 2026-04-19） | 线上实际数据，字段 `id/name/amount/message/date` |
| `donors - 副本.json` | 约 12 条**示例/假数据**（星辰大海 ¥288、Miner_Steve ¥128…） | 疑似测试或设计稿，**不可直接上线** |

### 4.4 友链 / 外部链接资产

页脚"快速链接"（`index.html:503-509`）：
- 服务器文档站 `https://doc.mccomet.top/`
- 服务器管理组 `./team.html#admin-group`
- UniteBan 联合封禁 `https://uniteban.megastudio.cn/`
- 苦力怕论坛宣传帖 `https://klpbbs.com/thread-117741-1-1.html`
- MineBBS 宣传帖 `https://www.minebbs.com/threads/comet.24000/`
- B 站宣传帖 `https://www.bilibili.com/opus/1171471653064933381`

页脚"推荐服务器"（友链位，4 条）：
- Comet 生存服务器 `https://doc.mccomet.top/server/subs/main.html` ⚠️ 该路径在现有文档站已不存在
- Comet 枪战服务器 `.../server/subs/cge.html` ⚠️ 同上
- Comet Java 私服 `https://server.feather.qzz.io`
- SlimeCraft 互通服 `https://qm.qq.com/q/cMJbLsZi6c`

社交 / 内容平台：QQ 674767893（点击复制）、B 站 `space.bilibili.com/535053377`、抖音"达达源"（点击复制）、Java 私服站 `https://server.comet.qzz.io`。

### 4.5 页脚联系方式块

服务器邮箱 `createtop@yeah.net`｜QQ 群 674767893｜在线时间 7*24｜中国·江苏（`index.html:525-530`）。

### 4.6 备案 / 合规

- **无备案号**、无公安备案、无 `robots.txt`、无 `sitemap.xml`、无 `manifest.json`（A 站目录内 grep 全空）。
- 有免责声明句（Mojang 商标声明）与 `CNAME`（GitHub Pages）。

---

## 5. 视觉现状

### 5.1 色板（`style.css:19-79` `:root`）

| 变量 | Hex | 用途 |
|---|---|---|
| `--primary` | `#2c4a8b` | 主色（深钴蓝），按钮/标题/滚动条/图标 |
| `--primary-light` | `#6083cf` | 主色亮部、hover |
| `--primary-dark` | `#13264e` | 主色暗部 |
| `--secondary` / `--dark` | `#1D273C` | 页面主背景 |
| `--darker` | `#161d2d` | 次级背景 / 滚动条轨道 |
| `--darkest` | `#091224` | 最深背景 |
| `--accent` | `#b983ff` | 辅色（薰衣草紫），装饰粒子/副标题强调 |
| `--accent-dark` | `rgb(72,46,99)` | 辅色暗部 |
| `--ct` | `#65499B` | 品牌遗留色（CT 时期） |
| `--light` | `#f8f9fa` | 正文文字 |
| `--diamond` | `#4AEAFF` | 强调青（原版钻石色） |
| `--emerald` | `#00E676` | 成功/正向 |
| `--gold` | `#FFCC00` | 金额/荣誉 |
| `--redstone` | `#FF3030` | 警示/红石 |
| `--info` / `--success` / `--warning` / `--danger` | `#3896D3` / `#63AF5E` / `#FFB626` / `#ED4A4C` | 语义色 |
| `--brown` / `--dirt` / `--stone` / `--obsidian` / `--coal` | `#8B5F3D` / `#866043` / `#7A7A7A` / `#2D0C3A` / `#333333` | 方块材质色 |
| 渐变 | `--gradient-1/2` `#2c4a8b→#1c3260`；`--gradient-3` 棕+蓝；`diamond/gold/redstone/obsidian/night` 5 组 | 卡片、按钮、背景 |

页面内还有硬编码强调色，值得收进新站 token：`#00DFFF`（特色卡高亮，`index.html:187,338`）、`#E59769`（私服链接，`team.html:137,193`）、`#ECBBBC`（爱心，`index.html:461`）、`#DDD605 / #55FFFF / #55FF55`（赞助统计数字，`donate.html:511-521`）、`#5EEBD2 / #d4af37 / #dadada`（三档赞助徽章）。

### 5.2 字体

| 声明 | 实际文件 | 说明 |
|---|---|---|
| `font-family: 'MinecraftTen'` | `assets/fonts/Cubic_11.woff2`（401 KB） | ⚠️ 名字与文件不符——文件名是 Cubic 11（像素中文字体），却注册成"MinecraftTen"；全站 `*` 默认字体就是它（`style.css:1-7, 86`） |
| `font-family: 'Minecraft'` | `assets/fonts/Minecraft.woff2`（1.5 MB） | 用于标题、`.section-title`、时间线标题等（`style.css:9-15` + 20 余处） |
| 未使用 | `assets/fonts/Minecraft.ttf`（16 MB）、`assets/fonts/unifont-17.0.03.woff2`（1.2 MB） | 全站 grep 只在 `原index.html` 引用过一次 `.ttf`；`unifont` 零引用 |
| 图标 | Font Awesome 6.4.0（CDN） | `index.html:8` |
| 动画 | animate.css 4.1.1（CDN） | `index.html:9` |

**无 `--font-*` 变量，字体名散落在 20+ 处硬编码**，是重构时的整理重点。

### 5.3 圆角 / 阴影 / 动效

- 圆角：`--radius-sm: 4px`、`md: 8px`、`lg: 12px`、`xl: 16px`、`full: 9999px`、`minecraft: 0px`（像素风零圆角开关，`style.css:73-78`）。
- 阴影：`sm/md/lg/xl/glass/inset/green/gold/blue` 共 11 档（`style.css:56-71`）。
- 过渡：`--transition-fast .2s` / `normal .3s` / `slow .5s`。
- 像素细节：`--block-border: 3px solid #111`、`.minecraft-bg` 16px 网格（`style.css:457-469`）、`.minecraft-divider`、`.falling-blocks`、`.pixel-particle`、`.pixel-btn`、`image-rendering: pixelated`。
- 响应式断点：`1200px / 992px / 768px / 576px`（`style.css:2011-2064, 2899-3066`）。

### 5.4 深色模式

**无主题切换**。全站只有一套深色皮肤（`body { background: var(--dark); color: var(--light) }`），无 `prefers-color-scheme`、无 `data-theme`、无切换按钮。404 / maintenance 也是深色。
对比：B 文档站由 VitePress 自带明暗切换（`config.mjs:32-34` 自定义了"主题/切换到浅色模式"文案）。

### 5.5 图片素材

**本地素材（可直接复用，6 个）** — 均在 `D:\Users\29851\Desktop\网站\Minecraft_wz\assets\images\`：

| 文件 | 大小 | 用途 | 引用处 |
|---|---|---|---|
| `logo.png` | 6.2 KB | favicon（`<link rel="icon">`） | 6 个 HTML 的 `<head>` |
| `server-logo.png` | 6.2 KB | 导航栏 Logo、页脚 Logo、文档站 logo | `index.html:160,483`；`team.html:57,372`；`donate.html:398,624`；`timeline.html:67,1316`；`doc.mccomet.top/docs/public/server-logo.png` |
| `Kongtou.png` | 2.9 KB | 404 页复古相框插画 | `404.html:261` |
| `qr-code.jpg` | 132 KB | 首页"加入我们"QQ 群二维码 | `index.html:446` |
| `微信收款码.png` | 74 KB | 赞助页微信收款码 | `donate.html:465` |
| `支付宝收款码.png` | 99 KB | 赞助页支付宝收款码 | `donate.html:474` |

**外链素材（不掌握在自己手里）**：

- Hero 背景：`style.css:796` `background-image: url('/api/placeholder/1920/1080')` → **占位符地址，实际就是空白/404**，首屏大图当前是缺失状态（靠 `::before` 渐变遮罩撑着）。
- 图集 10 张：全部指向 `https://cdn.ipfsscan.io/weibo/large/008EsglKly1ic1s*.jpg`（`index.html:268-295`），alt 文本含可用信息：只因2023 / 服务器一周年截图 / Baiyang / 一周目出生点 / kongtouの空中花园 / 玩家家园风景 ×3 / 活动 Special Week 4 / 二周目出生点。
- Java 子服背景：`https://cdn.ipfsscan.io/weibo/large/008EsglKly1ib5lqr9atqj31410u010i.jpg`（`index.html:117`）。
- 所有人物头像：`http://q.qlogo.cn/g?b=qq&nk={QQ号}&s=640`（QQ 头像 API，明文 HTTP）。
- 文档站配图：`helloimg.com`、`s41.ax1x.com`（思维导图、资源包图标等）。

**可直接复用的图片路径清单**（复制即用）：

```
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\images\logo.png
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\images\server-logo.png
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\images\Kongtou.png
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\images\qr-code.jpg
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\images\微信收款码.png
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\images\支付宝收款码.png
D:\Users\29851\Desktop\网站\doc.mccomet.top\docs\public\favicon.ico
D:\Users\29851\Desktop\网站\doc.mccomet.top\docs\public\server-logo.png
D:\Users\29851\Desktop\网站\doc.mccomet.top\.vitepress\dist\favicon.ico
```

**可复用的字体路径**：

```
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\fonts\Cubic_11.woff2      (像素中文，401 KB)
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\fonts\Minecraft.woff2     (标题，1.5 MB)
D:\Users\29851\Desktop\网站\Minecraft_wz\assets\fonts\unifont-17.0.03.woff2 (备用，1.2 MB，现未用)
```

---

## 6. 内容缺口（新官网需要但现有站点缺失）

### 🔴 完全缺失

| # | 缺口 | 现状证据 | 建议 |
|---|---|---|---|
| 1 | **更新日志 / 版本公告归档** | A 站只有 1 张写死的公告卡（`index.html:199-213`），无历史公告列表；B 站有 `ChangelogList.vue` 组件（6.9 KB）但**全站零引用** | 建 `/news` 列表 + 详情页，复用 `ChangelogList.vue` |
| 2 | **玩家守则细则（官网侧）** | A 站 4 页里**没有任何规则内容**，只在页脚链到文档站；规则全文只在 `docs/admin/rules.md` | 官网放"红线摘要 + 完整守则入口" |
| 3 | **新手教程 / 图文进服指引** | A 站 `#join-us` 只有 3 个按钮，"进服步骤"直接跳到文档站锚点（`index.html:432`，且该锚点依赖 emoji 标题，脆弱） | 官网内嵌 5 步图文教程（文案已有，见 §3.3） |
| 4 | **站点级 FAQ（非赞助 FAQ）** | 唯一 FAQ 在赞助页 `donate.html:584-604`；文档站有 `server/help/sv.md` 但不在主导航显眼处 | 提炼 10-15 条（IP 怎么拿、要不要正版、手机能否玩、卡怎么办…） |
| 5 | **赞助/财务公示（站内自洽）** | 赞助页 4 条 FAQ 里"财务公开"直接外跳 `kdocs.cn` 文档（`donate.html:601`）；无月度收支摘要 | 站内做"月度收支卡 + 外链原始台账" |
| 6 | **子服务器独立介绍页** | 页脚"推荐服务器"链接指向 `doc.mccomet.top/server/subs/main.html` 与 `cge.html` —— 这两个路径在现文档站**已不存在**（死链）；A 站无枪战/空岛/模组服页面 | 每服一页（状态 + 特色 + 入口），或统一到"子服务器"索引 |
| 7 | **服务器实时 TPS / 历史在线曲线** | 只查 `mcstatus.io` 的在线人数与 MOTD；Chart.js 已引入却完全没用（`index.html:11`） | 接 TPS 数据源 + 用现成 Chart.js 画 24h 在线曲线 |
| 8 | **2024-05 至 2026 年时间线** | `timeline.html` 最后一条是 2024-04-05；转型、四周目公测、机场后续、活动全缺 | 补 8-12 条（公告里已有转型叙事可改写） |
| 9 | **备案号 / 站点合规信息** | 全站无备案号、无 robots.txt、无 sitemap.xml | 若国内托管需补备案；补 robots/sitemap |
| 10 | **图片素材自主可控** | Hero 是 `/api/placeholder` 占位符（等于没有主视觉）；图集 10 张全是微博图床外链；头像全走 `q.qlogo.cn` | 图集落地到本地/CDN，重拍 Hero |
| 11 | **明暗主题切换** | 仅一套深色，无切换（对比文档站有） | 可选：跟文档站统一明暗双主题 |
| 12 | **多语言 / 英文页** | 无（文档站仅配置了语言菜单文案，未真正多语言） | 低优先级 |
| 13 | **招募页（管理组 / 创作者）** | 官网无；文档站有 `adminadd.md`、`creator-recruit.md` | 官网加"加入我们"入口 |
| 14 | **下载中心（资源包/客户端/地图）** | 只在文档站 `server/resources.md` 用卡片列出，无统一下载页 | 官网做资源包下载区（含版本/大小/更新日期） |

### 🟡 部分缺失 / 需修正

| # | 项 | 问题 |
|---|---|---|
| 15 | 公告时效性 | 唯一公告是 2026-08-01 的"转型通知"，之后无更新；转型完成后公告内容已过期 |
| 16 | 数据一致性 | IP 两套（`mcbe.mccomet.top:34004` vs `z9e.52mc.pro:34004`）；周目口径两套（三周目开放 vs 四周目公测）；开服时间两套（2023-02-01 vs 2023 年 2 月） |
| 17 | 团队页维护 | 8 位"优秀玩家"+9 位管理全为硬编码 HTML，改一次要动 40KB 文件 |
| 18 | 赞助数据 | `donors.json` 仅 3 条真实数据，`donors - 副本.json` 是假数据混在同目录，容易误用 |
| 19 | 文档站死链 | 115 条侧边栏链接中 21 条无目标文件（详见 §2.7） |
| 20 | 无障碍 / 语义 | 大量 `<font color>` 内联着色（`index.html:187,338,461`）、`<h3 class="join-info-title"></h3>` 空标题（`index.html:441-442`）、按钮用 `<a href="javascript:void(0)">` |
| 21 | 404 页梗文案 | `404.html` 随机语录含"测你们码""＊你摩洛哥炒饼"等内部梗，**不适合对外品牌形象**，建议新站换掉 |
| 22 | 依赖 | Font Awesome + animate.css + Chart.js 三个 CDN，Chart.js 未使用，可删 |

---

## 7. 旁支目录速写（C）

### C1 `D:\Users\29851\Desktop\网站\时间线\`

服务器历史的**原始截图素材库**，按月份归档：`2022.02`(7)、`2022.4`(12)、`2022.5`(24)、`2022.8`(15)、`2022.9`(12)、`2023.1`(26)、`2023.7`(12)、`2025.1`(1)，另有 1 张根目录大图 `173117otqp6w0p2bb3shwg.png`（1.4 MB，用作时间线页背景/大图）。文件名多为 QQ/手机截图原始名（`Screenshot_2026-04-07-..._com.tencent.mobileqq.jpg`、`IMG_2026...png`）。**共 109 张图，是时间线页配图的备料池**，与 `timeline.html` 的章节一一对应，但页面目前尚未引用（`timeline.html` 里大量 `<div class="carousel-track">` 空位）。

### C2 `D:\Users\29851\Desktop\网站\浮林服务器官网源码\`

**另一个服务器**（"浮林我的世界服务器"，`play.flna.top`，1.21.8，2024-07-10 开服）的官网源码，非 Comet 资产。价值在于其工程结构值得借鉴：`config.js` 把站点名/IP/版本/最大人数/开服日期/导航锚点/hero 轮播图/截图列表全部集中为配置对象（`config.js:1-40`），是"硬编码 HTML → 配置驱动"的现成参考样本。**内容是别家的，不可直接复用；只借架构思路。**

---

## 8. 给新官网的迁移建议（基于以上盘点）

1. **一手文案**：Hero / 特色 / 加入步骤 / 赞助 / 团队，A 站可直接搬；**四周目（冰河纪元）的描述质量最高**，取自 `docs/server/servers/main/index.md`，建议作为新站主叙事。
2. **信息架构**：A 站 6 个导航项太少（规则、公告、FAQ、下载全缺），B 站 6 个顶部项 + 3 套侧边栏过重。建议新站一级导航：`首页 / 开始游玩 / 服务器（子服+状态）/ 文档（外链）/ 社区（团队+活动）/ 赞助 / 公告`。
3. **数据层**：把 `donors.json`、团队、子服务器、时间线事件抽成 JSON/MD 数据源，避免再出现 `team.html` 40KB 硬编码。
4. **素材**：先解决 Hero 占位符和图床外链，把 10 张图集 + 109 张时间线原图收进自有 CDN。
5. **合规**：补 sitemap/robots/备案，替换 404 页内部梗文案，统一 IP/周目/开服时间三处口径。
