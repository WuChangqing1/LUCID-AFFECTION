# LUCID AFFECTION

《清醒的喜欢》的交互式创作手记与本地音乐制作工具。

手记把不同阶段的录音放在一条时间线上。听到某一段时，可以在完整编曲和钢琴版之间切换，比较同一句的多个版本，或沿着当时的想法回听旧稿。试听笔记保存在当前浏览器里，可以下载。

这个仓库只管理代码、使用说明和测试。真实手记正文、歌词、旋律、演奏数据、乐谱、录音、工程和声库都独立保管。演示所需的合成测试音和 PDF 样张由脚本在本地生成。

## 先跑起来

使用 Python 3.11 或更高版本。生成演示信号需要在命令行里能调用 FFmpeg。网页构建器只依赖 Python 标准库。

```sh
python tools/demo.py
python build.py local/demo dist --single local/demo.html --manifest local/checksums.txt
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

浏览器打开 [本机预览](http://127.0.0.1:8000/)，点「听最新器乐版」，试试在不同信号间切换。也可以直接打开 `local/demo.html` 检查单文件离线播放。测试音有持续的纯音，请先调低播放音量。

演示目录只在首次运行时创建。再次构建可直接运行第二条命令。需要新测试数据时，运行 `python tools/demo.py local/another`，再改用这个输入目录。

首页可选择原版、圣诞和元旦皮肤。页面会记住上次手动选择。也可以在链接末尾加上 `?skin=original`、`?skin=christmas` 或 `?skin=newyear` 来指定打开时的场景。点节日封面的空白处会触发星光或烟花。星光按钮控制动效，初始状态跟随系统的减少动态效果设置。

## 手记与数据

| 文件 | 用途 |
| --- | --- |
| `web/index.html.in` | 页面结构和可替换的文案位置 |
| `web/theme.css` | 响应式布局、颜色、动效和播放器样式 |
| `web/night.js` | 用 Canvas 绘制封面，随播放和指针移动变化 |
| `web/moonlight.js` | 原版的星光、云影、飞鸟和湖面交互，按素材中的音符起点驱动星座 |
| `web/skins.css` 和 `web/seasons.js` | 三套配色、场景选择、湖面和播放器封面 |
| `web/winter.js` | 极光、松树灯饰与雪景 |
| `web/midnight.js` 和 `web/fireworks.js` | 钟盘、城市灯火、烟花与倒影 |
| `web/journal.js` | 章节、曲库、分段试听、版本对比、谱面和本地笔记 |
| `build.py` | 校验素材引用，构建目录版与内嵌音频版，可输出 SHA-256 清单 |

以生成的 `local/demo` 为可运行样例。用自己的数据时，建议在仓库外新建输入目录。

- `copy.json` 存放标题、章节引言和署名等模板字段。部分字段支持 HTML，只构建可信任的本地输入。
- `data.json` 中，`chapters` 描述章节，`tracks` 关联音频路径、秒数、标记和波形。`studies`、`round2` 和 `piece` 分别控制三组试听界面。页面依赖示例中的角色 ID 和分组顺序。调整交互结构时，需要一起修改模板、脚本和校验规则。
- `media/<id>.mp3` 存放试听副本，可用 `--media` 指定单独的素材目录。单文件版会内嵌所有录音。每次公开发布前请使用新的输出目录，按清单检查实际发布内容。

## 从演奏事件制作音频

这些工具采用 4/4 拍和固定的乐器分工。安装 `requirements.txt` 中的依赖。渲染 WAV 还需要 FluidSynth 和自备的 GM SoundFont，编码与响度检查需要 FFmpeg。

在独立的工作目录中准备两个 UTF-8 JSON 文件。下文用 `local/session` 代表这个目录。渲染和混音会写入其中的 `work/` 与 `Studio/`，请为不同版本使用独立目录。

| 输入 | 结构 |
| --- | --- |
| `session.json` | `bpm` 为每小节一个速度值，可选 `key` 为 MIDI 调号 |
| `notes.json` | 每个角色对应一个事件数组，每个事件为 `[起拍, MIDI音高, 持续拍数, 力度]`，休止的角色用空数组 |
| `session.json` 可选字段 | `controls` 按角色存放 `[起拍, CC编号, 值]`，`automation` 按角色存放 `[小节号, 线性增益]`，从第 1 小节起递增。当前混音器读取键盘和电吉他的增益曲线 |
| 段落与标记 | 可选 `sections` 中每项包含 `start_bar`、`bars`、`id`、`title`，可选 `chords` 中每项包含 `t` 和 `sym` |

起拍和和弦位置以四分音符为单位，从 0 开始。小节号从 1 开始。`Melody`、`Left`、`Guitar`、`Nylon`、`Cello`、`Strings`、`Bass`、`Pulse` 组成八轨编曲。`Piano` 是钢琴版的另一条主线，和 `Left` 共用左手。两个混音都需要有可听信号。最小事件示例见 [测试](tests/test_pipeline.py)。

```sh
python -m pip install -r requirements.txt
python tools/render.py local/session --font /path/to/instruments.sf2
python tools/mix.py local/session
python tools/verify.py local/session
```

1. 渲染器导出带速度和标记的 MIDI 及独立音轨。省略 `--font` 只生成 MIDI。可用 `--piano-font` 为键盘指定另一套音源，用 `--fluidsynth` 指定可执行文件。
2. 混音器按乐器处理滤波、声像、混响和动态。完整编曲与八条分轨使用同一条总线增益曲线，输出 44.1 kHz、24 位 WAV 和两个 MP3 试听版。仅在演奏与分轨处理完全不变时可用 `--master` 复用处理后的音轨。
3. 校验器核对 MIDI 事件数、音频长度、综合响度、真峰值，以及分轨相加与总混之间的最大采样误差。

## 开发与版本管理

```sh
python -m unittest discover -s tests -v
node tests/smoke.cjs
```

第一条命令需要上面的 Python 依赖和 FFmpeg。第二条是可选的播放测试，需要先生成两种演示页面，并让 Node.js 可以加载 Playwright 和 Chromium。可用环境变量 `CHROME` 指定本机浏览器。

发布代码时用 Git 标签标记版本。内容工程可单独记录对应的代码提交号和构建清单。仓库默认只跟踪指定目录和文件类型，提交前仍需检查 `git diff --cached`，避免把真实素材写进模板或测试。

## 许可

本仓库的软件和随附使用说明采用 [MIT License](LICENSE)。许可范围仅限仓库内的代码和文档。曲目、歌词、录音、乐谱及第三方素材未随本仓库授权。
