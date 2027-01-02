# 中文与中英混排高端网页排版圣经（CJK Craft Guide · Windows & macOS 双端校准版）

市面上绝大多数欧美「去 AI 味」插件（如 Hallmark、Impeccable、awesome-design-md）只按拉丁字母和海外网络环境设计。一旦直接照搬到中文网页或国内环境，立刻会出现**Google Fonts 阻塞白屏 20 秒、Windows 退回粗糙中易宋体（SimSun）、汉字负字距挤成一团、行距憋闷、廉价红金古风**五大翻车。

以下是 BrandCraft 专门提炼的大品牌中文官网（Apple 中国、观夏 To Summer、蔚来 NIO、大疆 DJI、少数派、故宫当代文创）实战排版基准：

---

## 1. Windows + macOS 双端不翻车的中文字体栈（全站最多 2 族）

**铁律**：`PingFang SC`（苹方）和 `Songti SC`（华文宋体）**仅存在于 macOS/iOS**！在 Windows 电脑上，如果只写 `'Noto Serif SC', 'Songti SC', serif`，一旦网络加载慢，浏览器就会直接回退到粗糙发虚的 **`SimSun`（中易宋体）**！
因此，每一组字体栈必须同时照顾 **macOS 原生字库 + Google Fonts 网络字库 + Windows 高品质内置/Office 字库（`STZhongsong` 华文中宋 / `Microsoft YaHei UI`）**：

| 品牌气质 | 推荐标题字体栈（Display） | 推荐正文字体栈（Body） | 适用场景 |
|---|---|---|---|
| **现代旗舰 / 极简科技** | `'SF Pro Display', 'Plus Jakarta Sans', 'PingFang SC', 'HarmonyOS Sans SC', 'MiSans', 'Noto Sans SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif` | `'SF Pro Text', 'Plus Jakarta Sans', 'PingFang SC', 'HarmonyOS Sans SC', 'Noto Sans SC', 'Microsoft YaHei UI', 'Microsoft YaHei', sans-serif` | 苹果风、Linear、Stripe、大疆、SaaS、工具台 |
| **高级画册 / 东方新中式** | `'Cormorant Garamond', 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'STZhongsong', 'STSong', Georgia, serif` | `'Instrument Sans', 'PingFang SC', 'HarmonyOS Sans SC', 'Noto Sans SC', 'Microsoft YaHei UI', sans-serif` | 观夏风、Aesop、茶饮咖啡、香氛、医疗疗愈、精品买手店 |
| **建筑平面 / 学术策展** | `'Archivo', 'PingFang SC', 'HarmonyOS Sans SC', 'Noto Sans SC', 'Microsoft YaHei UI', sans-serif`（字重 `700/800`） | `'IBM Plex Sans', 'PingFang SC', 'HarmonyOS Sans SC', 'Noto Sans SC', 'Microsoft YaHei UI', sans-serif` | 瑞士平面、工作室、高校课题组、学术主页、高级简历 |
| **暗房影画 / 文化叙事** | `'Fraunces', 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'STZhongsong', 'STSong', Georgia, serif` | `'Instrument Sans', 'PingFang SC', 'HarmonyOS Sans SC', 'Noto Sans SC', 'Microsoft YaHei UI', sans-serif` | 影视、摄影集、独立游戏、纪录片、艺术专题 |

---

## 2. 国内网络零阻塞字体加载（`P07` 秒开铁律）

在国内网络或离线演示环境下，普通 `<link href="https://fonts.googleapis.com/..." rel="stylesheet">` 会**同步阻塞浏览器首屏渲染长达 15–25 秒**！
所有使用 Google Fonts 外链的页面，**必须**采用非阻塞异步切换写法：

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;600;700&display=swap" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;500;600;700&display=swap"></noscript>
```

这样离线或国内直连时 **0 毫秒秒开渲染**（先用本机苹方/华文中宋/雅黑 UI 稳稳托底），外网通畅时加载完自动平滑升级字体，彻底杜绝演示现场白屏转圈！

---

## 3. 字距与行高：绝对不能照搬英文参数！

汉字是方块满框结构，光学重心比拉丁字母密得多：

| 排版元素 | 英文基准 | 中文基准（强制校准） | 常见 AI 翻车点 |
|---|---|---|---|
| **超大主标题 (`<h1>`)** | `letter-spacing: -0.03em ~ -0.04em`; `line-height: 0.98 ~ 1.08` | **无衬线**：`letter-spacing: -0.015em ~ 0em`; `line-height: 1.15 ~ 1.25`<br>**宋体/新中式**：`letter-spacing: 0.03em ~ 0.08em`; `line-height: 1.24 ~ 1.35` | 照搬英文 `-0.05em` 和 `line-height: 0.95`，导致汉字互相撞框 |
| **二级标题 (`<h2>`)** | `letter-spacing: -0.02em`; `line-height: 1.15` | `letter-spacing: 0em ~ 0.02em`; `line-height: 1.3 ~ 1.4` | 中文大标题切两行后上下粘连 |
| **正文段落 (`<p>`)** | `line-height: 1.55 ~ 1.65`; 行宽 `55 ~ 70ch` | **`line-height: 1.75 ~ 1.92`**; 行宽 **`32 ~ 44` 个汉字（约 `34em ~ 42em`）** | 照搬 `line-height: 1.4` 和全屏通栏长行，读着极累 |
| **导航与按钮文字** | `0.875rem ~ 0.95rem` | `0.875rem ~ 0.95rem`（**首屏绝不使用 `< 13px` 蚂蚁字**），按钮文字使用 `var(--accent-ink)` 保证 `>= 4.5:1` 对比度 | 按钮文字过小或暖金/橙底配白字看不清 |
| **价格、参数、数据** | `font-variant-numeric: tabular-nums` | 同样强制 `font-variant-numeric: tabular-nums`，确保数字列与单位对齐 | 数字左右抖动、不对齐 |

---

## 4. 中文文案「去 AI 味」红黑榜

网页有没有“AI 味”，一半在视觉，另一半在**文案**。哪怕版面再干净，只要标题写着「全面赋能您的数字化转型」，高级感瞬间清零。

- **彻底拉黑的 AI 套话**：
  - `一站式解决方案` / `全面赋能` / `重塑未来` / `开启智能新时代` / `颠覆性体验` / `无缝衔接` / `智慧引领` / `极致丝滑` / `开启新篇章` / `智享未来` / `打造极致的……` / `不仅……而且……更……`
- **大品牌真实文案的写法**：
  - **说具体材质、动作与结果**：
    - ❌「重新定义您的咖啡体验，开启味蕾新纪元」
    - ✅「云南保山浅烘，清晨七点现磨。」
  - **标题短到一眼扫完（6~14 字）**，副标题只补一句实在话（18~36 字）；
  - **自然标点**：标题末尾不加句号；正文少用一长串 `——` 破折号和感叹号；中英文与数字之间保持舒适视觉间距。

---

## 5. 东方/新中式网页的真正高级感（「计白当黑」）

做中式或国风网页时，最忌讳「大红底 + 亮金渐变 + 祥云 PNG 贴图 + 古风花字」：
1. **用矿物中性色定调**：宣纸白（`#f7f5f0`）、青灰宣（`#ede8de`）、松烟墨（`#1f2321`）、黛青（`#1b2120`）；
2. **点睛色面积压在 3% 以内**：只在印章、激活下划线或唯一主按钮上点一抹朱砂红（`#9e3329`）或石青（`#3f5851`）；
3. **留白要敢空**：40% 以上开放空白区域，让主体摄影和宋体大字有呼吸感；
4. **竖排极度克制**：仅用于 2~6 个字的章回题签或边注（`writing-mode: vertical-rl`），正文与导航永远横排保证流畅阅读。
