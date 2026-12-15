# -# 电影台词猜猜乐 · CINEMA QUOTE QUIZ

> 一句台词，唤醒一部电影。你能猜中多少？

一个用 **React + Vite** 实现的中文电影知识问答网页小游戏：题库收录 **200 道**经典华语电影选择题（台词猜片 / 导演问答 / 年份问答 / 同导演作品），每局随机抽 10 ，四选一作答，提交后立即判分并展示影片资料。

- 无后端、无注册、无数据库，历史最高分保存在浏览器 `localStorage`
- 背景是 **200 张程序化生成的电影海报墙 + 半透明毛玻璃模糊层**，鼠标悬停时海报有放大提亮的微动效
- 题库由脚本从人工核实的影片主数据自动生成，答案由校验脚本逐题比对，杜绝错配
- 深色电影放映厅风格，桌面端 / 平板 / 手机端自适应

---

## 一、环境要求

| 项目 | 要求 |
| --- | --- |
| Node.js | **≥ 18.0.0**（推荐 20 / 22 LTS） |
| npm | ≥ 9 |
| 浏览器 | Chrome / Edge / Firefox / Safari 近两年版本 |

> 本机当前未安装系统级 Node.js。若需立即运行，可直接使用已下载好的便携版：
> `C:\tmp\node22\node.exe`（把它加入 PATH，或直接调用 `C:\tmp\node22\npm.cmd`）。

## 二、安装与运行

```bash
cd movie-quote-quiz

# 1. 安装依赖
npm install

# 2. 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 3. 生产构建，产物在 dist/
npm run build

# 4. 本地预览构建产物（默认 http://localhost:4173）
npm run preview
```

**手机端试玩**：开发服务器已开启 `host: true`，让手机与电脑处于同一局域网，
用手机浏览器访问 `http://<电脑局域网 IP>:5173` 即可。

```bash
# Windows 查看本机 IP
ipconfig
```

### 双击直接打开（无需服务器）

`npm run build` 会额外产出一个**自包含的单文件 HTML**，双击即可在浏览器中玩，不需要本地服务器：

| 文件 | 说明 |
| --- | --- |
| `release/电影台词猜猜乐-双击打开.html` | 单文件版（CSS / JS / 题库全部内联） |
| `电影台词猜猜乐-双击打开.html` | 根目录副本，方便直接找到 |
| `dist/index.html` | 同样已内联，双击即可运行 |

> **为什么默认打开是空白？** Vite 的默认产物是 `<script type="module" crossorigin src="./assets/xxx.js">`，
> 浏览器在 `file://` 协议下会以 CORS 原因拒绝加载模块脚本，于是整页空白；
> 而根目录的 `index.html` 是**开发入口**（内含 JSX、引用 `/src/main.jsx`），本来就不能直接双击打开。
> `npm run build:single` 会把 JS 与 CSS 内联进 HTML、剥离 modulepreload polyfill、
> 并把脚本移到 `</body>` 前（否则 React 会因取不到 `#root` 报 error #299），从而得到可双击运行的单文件。

单独执行单文件打包（必要时会自动重新执行 `vite build`）：

```bash
npm run build:single
```

### 题库相关脚本

```bash
npm run build:bank   # 从 src/data/films.json 重新生成 src/data/questionBank.json
npm run check:bank   # 逐题校验题库（答案是否与主数据一致），不通过则以非 0 退出码失败
```

`npm run build` 会自动依次执行 `build:bank` → `check:bank` → `vite build` → `build:single`，
即**每次构建都会重新生成并校验题库**，避免生成产物与主数据脱节。

## 三、目录结构

```
movie-quote-quiz/
├── index.html                 # 开发入口（Vite dev 用，不能直接双击打开）
├── package.json               # 依赖与脚本
├── vite.config.js             # Vite 配置（相对 base、局域网可访问）
├── .gitignore
├── README.md
├── 电影台词猜猜乐-双击打开.html   # ★ 单文件版，双击即玩（构建产物）
├── public/                    # 静态资源目录
├── release/                   # 单文件版输出目录（构建产物）
├── scripts/
│   ├── build-question-bank.mjs   # 题库生成器：films.json → questionBank.json（固定种子）
│   ├── validate-question-bank.mjs# 题库校验器：逐题核对答案与主数据是否一致
│   ├── build-single-file.mjs     # 单文件打包器：内联 JS/CSS，产出可双击运行的 HTML
│   └── verify-single-file.mjs    # 单文件版自动化验证脚本（驱动 Chrome 跑完整一轮）
└── src/
    ├── main.jsx               # React 挂载入口
    ├── App.jsx                # 游戏主状态机（开始 / 答题 / 结算 三阶段）
    ├── data/
    │   ├── films.json         # ★ 影片主数据（80 部影片 / 103 条台词，人工核实）
    │   └── questionBank.json  # ★ 生成的题库（200 道选择题，由脚本产出，勿手改）
    ├── utils/
    │   ├── constants.js       # 题量、分值、存储键、难度元数据、选项字母
    │   ├── questions.js       # 读取题库、洗牌与抽题（保证不重复）
    │   ├── posters.js         # 程序化海报生成（配色 / 版式 / 倾斜角 / 悬停延迟）
    │   └── storage.js         # localStorage 历史最高分读写
    ├── components/
    │   ├── GameHeader.jsx     # 顶部：标题 / 英文副标题 / 游戏状态
    │   ├── PosterWall.jsx     # 背景海报墙（200 张）+ 半透明模糊层
    │   ├── StatsBar.jsx       # 得分、答对数、进度、最高连对
    │   ├── ProgressBar.jsx    # 挑战进度条
    │   ├── QuestionCard.jsx   # 题干卡片（题号 / 题型 / 难度 / 题干）
    │   ├── OptionList.jsx     # 四个选项 + 选择 / 对错高亮状态机
    │   ├── FeedbackPanel.jsx  # 正确 / 错误反馈 + 影片资料 + 解析
    │   ├── StartScreen.jsx    # 开始页（宣传语、题库概览、规则、历史最高分）
    │   └── ResultScreen.jsx   # 结算页（得分、正确率、最高分）
    └── styles/
        └── global.css         # 深色毛玻璃主题与响应式规则
```

## 四、游戏规则

1. 每局共 **10** 道题，从 200 道题库中随机抽取，同一局内不重复。
2. 每题 **四选一**，答对 **+10 分**；答错 **0 分**（不扣分）；跳过 **0 分**（计入答错）。
3. 每题只有一次正式作答机会，提交后选项与按钮全部锁定，无法重复得分。
4. 提交后展示正确选项、影片年份、导演、相关演员与影片背景介绍。
5. 全部题目完成后进入成绩结算页，可「再挑战一次」或「返回开始页面」。
6. 历史最高分写入 `localStorage`（键名 `movie-quote-quiz:best-score`），刷新后依然保留。

### 选项状态机

`src/components/OptionList.jsx` 中每个选项有 5 种状态，由 `submitted` 与 `selected` 推导：

| 状态类名 | 含义 |
| --- | --- |
| `option--idle` | 未选中 |
| `option--selected` | 已选中但未提交 |
| `option--correct` | 提交后，正确答案（绿色 ✓） |
| `option--wrong` | 提交后，玩家所选的错误答案（红色 ✕） |
| `option--muted` | 提交后，其余干扰项（变暗） |

## 五、背景海报墙与毛玻璃效果

背景由 `src/components/PosterWall.jsx` + `src/utils/posters.js` 协作生成：

- **200 张海报**：依据影片名做 FNV 哈希，稳定地从 10 套配色 × 5 种版式（`sun` / `portrait` / `stripes` / `title` / `noir`）中取样，配上倾斜角 `--poster-tilt` 与逐格递增的 `transition-delay`。
- **半透明模糊层**：`.poster-wall__veil` 叠加 `backdrop-filter: blur(7px) saturate(1.25)` 与深色渐变，形成磨砂玻璃质感；卡片面板 `.glass` 再叠一层 `blur(20px)`（移动端 14px）。
- **悬停微动效**：`.poster:hover` 时放大 1.14 倍、上浮 5px、按自身倾斜角旋转，并提亮至 `saturate(1.35) brightness(1.35)`，配合逐格延迟形成波浪式响应。

> **关于图片版权**：项目规范禁止未经授权批量抓取网站剧照，因此这 200 张「海报」全部由 CSS 渐变实时合成，
> **零外部图片请求、零版权风险**。

> **关于指针事件**：`.app` / `.app__inner` / `.app__footer` 默认 `pointer-events: none`，
> 只有玻璃面板、反馈区、按钮与文字重新接管指针事件。否则这些透明容器会铺满视口拦截鼠标，
> 导致 `.poster:hover` 永远无法触发。

## 六、题库说明

题库分两层，**主数据是唯一真源**：

### 6.1 影片主数据 `src/data/films.json`

人工核实的影片与台词数据，共 80 部影片、103 条台词：

```jsonc
{
  "films": [
    {
      "movie": "霸王别姬",           // 标准电影名称
      "aliases": ["霸王別姬"],       // 别名（备查）
      "year": 1993,                  // 上映年份
      "director": "陈凯歌",          // 导演（多人以「、」分隔）
      "actors": ["张国荣", "巩俐"],  // 相关演员
      "difficulty": "中等",          // 难度：简单 / 中等 / 困难
      "quotes": [                    // 该片的经典台词
        { "text": "既然要活，就别活得像个死人。", "note": "程蝶衣" }
      ],
      "explanation": "……影片背景介绍……" // 一句话背景
    }
  ]
}
```

新增影片或台词：直接往 `films` 数组里追加对象即可，随后执行 `npm run build:bank` 重新生成题库。

### 6.2 生成题库 `src/data/questionBank.json`

**该文件由脚本生成，不要手工修改。** 四种题型：

| 题型 | `type` | 题干 | 正确答案 |
| --- | --- | --- | --- |
| 台词猜片 | `quote` | 「……」这句经典台词，出自哪部电影？ | 影片名 |
| 导演问答 | `director` | 《X》由哪位导演执导？ | 主导演（取「、」前第一位） |
| 年份问答 | `year` | 《X》最早是哪一年上映的？ | `2002年` |
| 同导演作品 | `sameDirector` | 以下哪部与《X》出自同一位导演之手？ | 同导演的另一部影片 |

干扰项从题库其它影片 / 导演 / 年份中随机抽取，选项顺序随机打乱，
生成过程使用**固定随机种子（mulberry32, seed = 20241215）**，保证任何机器上生成结果完全一致。

### 6.3 题库质量校验

`scripts/validate-question-bank.mjs` 会逐题机械核对：

- 题量恰好 200、id 唯一且连续、题干无重复；
- 每题 4 个互不相同的选项、`answerIndex` 合法、解析非空；
- 正确答案与 `films.json` 主数据**严格一致**（台词题校验台词确实属于该片，年份题校验年份，导演题校验主导演，同导演题校验两片导演相同）；
- 任何一项不通过即以非 0 退出码失败，`npm run build` 随之中止。

当前实测输出：

```
✓ 题库校验通过
  题目总数：200
  题型分布：{"quote":103,"director":45,"year":28,"sameDirector":24}
  覆盖影片：80 部
  难度分布：{"简单":105,"中等":71,"困难":24}
```

> 题库内容均依据公开资料核实，台词以影片国语版 / 通行字幕文本为准；
> 没有可靠出处的网络流行语、电视剧台词、小品金句一律未收录。

## 七、验收自查结果

| # | 验收项 | 结果 |
| --- | --- | --- |
| 1 | 页面可正常启动 | ✅ `npm run dev` / `npm run build` 均通过 |
| 2 | 题库为 200 道且答案全部正确 | ✅ 校验脚本逐题比对通过，覆盖 80 部影片 |
| 3 | 每题有题干、4 个选项与正确答案 | ✅ `question` / `options` / `answerIndex` 齐全 |
| 4 | 能够随机抽取题目 | ✅ 每局重新洗牌抽取 10 道 |
| 5 | 同一局不重复抽题 | ✅ 实测 10 题互不重复 |
| 6 | 背景为 200 张海报的毛玻璃墙 | ✅ 200 个 `.poster`，网格 25×8（桌面）/ 10×20（手机） |
| 7 | 毛玻璃模糊层生效 | ✅ `.poster-wall__veil` blur(7px)，面板 `.glass` blur(20px) |
| 8 | 海报悬停微动效 | ✅ 实测内容列外侧 32 张可见海报全部可悬停并触发放大提亮 |
| 9 | 选项选择与高亮反馈正确 | ✅ 答对绿 ✓、答错红 ✕、其余变暗，提交后全部锁定 |
| 10 | 防止重复提交与重复加分 | ✅ 提交后选项 / 提交 / 跳过按钮禁用，连点无效 |
| 11 | 计分与进度统计正确 | ✅ 实测 5 对 5 错 = 50 分，进度 1/10 → 10/10 |
| 12 | 答错时给出正确答案与影片资料 | ✅ 显示年份 / 导演 / 演员 + 背景解析 |
| 13 | 完成 10 题进入结算页 | ✅ 结算页展示最终得分等 6 项数据 |
| 14 | 能重新开始一局 | ✅ 「再挑战一次」重新抽题并重置积分 |
| 15 | 刷新后历史最高分保留 | ✅ 实测刷新后仍保留，并触发 🏆 破纪录提示 |
| 16 | 手机端与桌面端正常显示 | ✅ 1200 / 768 / 390px 三档实测无横向滚动，布局自适应 |
| 17 | 双击 HTML 可直接运行 | ✅ `file://` 协议下实测：200 张海报渲染、完整 10 题可玩、结算正确、localStorage 可用 |

## 八、后续可扩展方向

- 题库扩容并按「年代 / 港产 / 内地 / 动画」分类抽取
- 增加限时模式、连击加成、难度递增
- 引入音效与台词朗读（Web Speech API）
- 将最高分榜迁移到后端或支持分享成绩卡
