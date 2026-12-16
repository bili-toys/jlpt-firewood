# 一柴一会 · JLPT 单词

每个日语单词一块柴。先在心里想好读音和意思，再一斧劈开看答案。静态页面，入口 `index.html`，不请求外部资源，双击可直接打开。

- 拖动木头把字转正（顺木纹），点一下劈开；没对准也能劈，只是要两斧。
- 劈开后左半是读音，右半是意思。**记得**就码进柴堆，**忘了**就放一边晾着，隔三根再来。
- 十根一捆，天色从早到晚，最后点起篝火回看这一捆。忘过的词下一捆优先出现。
- 没有倒计时，没有失败。键盘：左右键转动，空格劈，1 忘了，2 记得。

| 文件 | 内容 |
|---|---|
| `js/rules.js` | 选词、忘词重排、木纹判定，纯函数 |
| `js/wood.js` | 木头的几何（截面劈开）和程序贴图 |
| `js/yard.js` | three.js 院子：木头、斧头、天色、篝火 |
| `js/game.js` | 流程、界面、声音、存档 |
| `js/words.js` | N5/N4/N3 词库，与同系列相同 |
| `js/three.min.js` | three.js 0.187.0（MIT），按 `tools/three-entry.js` 精简 |

存档：`localStorage` 的 `firewood_v1`。测试：`node test/rules.test.js && node test/wood.test.js`。

重新构建 three：`esbuild tools/three-entry.js --bundle --minify --format=iife --global-name=THREE --target=es2019 --legal-comments=inline --outfile=js/three.min.js`

## 选型记录

- **灵感**：screen.toys 的劈柴模拟器（转动、点一下劈开）。没有使用它的模型、贴图、声音或代码；木头、院子、声音都由本仓库的代码生成。
- **学习方式**：比较过四选一（容易蒙对，同系列已有）、打字（手机上打断手感）、先回想再自评（选用，和“劈开看里面”一致）。
- **劈开**：比较过通用布尔运算库（three-bvh-csg，任意形状都能切，但多带一个依赖）、预先切好的模型（每次都一样）、自己切截面多边形（选用，木头是直柱，二十行就够，面积守恒可测试）。
