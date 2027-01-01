# 中文与中英混排高端网页排版圣经（CJK Craft Guide）

市面上绝大多数欧美「去 AI 味」插件（如 Hallmark、Impeccable、awesome-design-md）都是按拉丁字母设计的。一旦直接照搬到中文网页，就会立刻出现**字挤成一团、行距憋闷、宋体发虚、中英高低不齐、廉价古风配色**等典型翻车。

以下是 BrandCraft 专门提炼的大品牌中文官网（Apple 中国、观夏 To Summer、蔚来 NIO、大疆 DJI、少数派、故宫当代文创）实战排版基准：

---

## 1. 中文字体栈黄金搭配（按气质选，全站最多 2 族）

永远不要只写 `font-family: 'Inter', sans-serif;` 然后把中文扔给 Windows 默认丑宋体（SimSun）。必须显式配置优雅的中文与跨平台回退栈：

| 品牌气质 | 推荐标题字体栈（Display） | 推荐正文字体栈（Body） | 适用场景 |
|---|---|---|---|
| **现代旗舰 / 极简科技** | `'SF Pro Display', 'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif` | `'SF Pro Text', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif` | 苹果风、Linear、Stripe、大疆、SaaS、工具台 |
| **高级画册 / 东方新中式** | `'Cormorant Garamond', 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', serif` | `'Instrument Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` | 观夏风、Aesop、茶饮咖啡、香氛、文旅、精品买手店 |
| **建筑平面 / 策展出版** | `'Archivo', 'Noto Sans SC', 'PingFang SC', sans-serif`（字重 `700/800`） | `'IBM Plex Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` | 瑞士平面、工作室、展览、个人作品集、高级简历 |
| **暗房影画 / 文化专题** | `'Fraunces', 'Noto Serif SC', 'Songti SC', serif` | `'Instrument Sans', 'PingFang SC', 'Noto Sans SC', sans-serif` | 影视、摄影集、独立游戏、纪录片、艺术专题 |

> **关键细节**：通过 Google Fonts 加载 `Noto Sans SC` / `Noto Serif SC` 时，务必保留 `PingFang SC` / `Hiragino Sans GB` / `Microsoft YaHei` 作为秒开回退，避免首次加载闪白或退回系统默认宋体。

---

## 2. 字距与行高：绝对不能照搬英文参数！

汉字是方块满框结构，光学重心比拉丁字母密得多：

| 排版元素 | 英文基准 | 中文基准（强制校准） | 常见 AI 翻车点 |
|---|---|---|---|
| **超大主标题 (`<h1>`)** | `letter-spacing: -0.03em ~ -0.04em`; `line-height: 0.98 ~ 1.08` | **无衬线**：`letter-spacing: -0.015em ~ 0em`; `line-height: 1.15 ~ 1.25`<br>**宋体/新中式**：`letter-spacing: 0.03em ~ 0.08em`; `line-height: 1.25 ~ 1.35` | 照搬英文 `-0.05em` 和 `line-height: 0.95`，导致汉字互相撞框 |
| **二级标题 (`<h2>`)** | `letter-spacing: -0.02em`; `line-height: 1.15` | `letter-spacing: 0em ~ 0.02em`; `line-height: 1.3 ~ 1.4` | 中文大标题切两行后上下粘连 |
| **正文段落 (`<p>`)** | `line-height: 1.55 ~ 1.65`; 行宽 `55 ~ 70ch` | **`line-height: 1.75 ~ 1.92`**; 行宽 **`32 ~ 44` 个汉字（约 `36em ~ 42em`）** | 照搬 `line-height: 1.4` 和全屏通栏长行，读着极累 |
| **导航与按钮文字** | `0.875rem ~ 0.95rem` | `0.875rem ~ 0.95rem`（**首屏绝不使用 `< 13px` 蚂蚁字**），`letter-spacing: 0.01em ~ 0.03em` | 按钮文字过小或全英文大写强行拉宽 |
| **价格、参数、数据** | `font-variant-numeric: tabular-nums` | 同样强制 `font-variant-numeric: tabular-nums`，确保数字列与单位对齐 | 数字左右抖动、不对齐 |

---

## 3. 中文文案「去 AI 味」红黑榜

网页有没有“AI 味”，一半在视觉，另一半在**文案**。哪怕版面再干净，只要标题写着「全面赋能您的数字化转型」，高级感瞬间清零。

- **彻底拉黑的 AI 套话**：
  - `一站式解决方案` / `全面赋能` / `重塑未来` / `开启智能新时代` / `颠覆性体验` / `无缝衔接` / `智慧引领` / `打造极致的……` / `让一切变得更简单` / `不仅……而且……更……`（三段式排比套话）
- **大品牌真实文案的写法**：
  - **说具体材质、动作与结果**：
    - ❌「重新定义您的咖啡体验，开启味蕾新纪元」
    - ✅「云南保山浅烘，清晨七点现磨。」
  - **标题短到一眼扫完（6~14 字）**，副标题只补一句实在话（18~36 字）；
  - **自然标点**：标题末尾不加句号；正文少用一长串 `——` 破折号和感叹号；中英文与数字之间保持舒适视觉间距（如 `支持 12 套大品牌体系`）。

---

## 4. 东方/新中式网页的真正高级感（「计白当黑」）

做中式或国风网页时，最忌讳「大红底 + 亮金渐变 + 祥云 PNG 贴图 + 古风花字」：
1. **用矿物中性色定调**：宣纸白（`#f7f5f0`）、青灰宣（`#ede8de`）、松烟墨（`#1f2321`）、黛青（`#1b2120`）；
2. **点睛色面积压在 3% 以内**：只在印章、激活下划线或唯一主按钮上点一抹朱砂红（`#9e3329`）或石青（`#3f5851`）；
3. **留白要敢空**：40% 以上开放空白区域，让主体摄影和宋体大字有呼吸感；
4. **竖排极度克制**：仅用于 2~6 个字的章回题签或边注（`writing-mode: vertical-rl`），正文与导航永远横排保证流畅阅读。
