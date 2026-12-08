# 林声找句

录音复核员设定目标轮廓、搜索速度和阈值，用时频图定位候选并按秒回听。

## 在 Linux 上运行

需要 Node.js 20 或更新版本和 npm。前端是原生 HTML、CSS、JavaScript 和 Canvas。服务端使用 Node.js 标准库。仓库没有 npm 依赖。

```sh
npm run build
npm start
```

浏览器打开 `http://127.0.0.1:4130`。要更改监听地址或端口，可以运行 `HOST=0.0.0.0 PORT=4130 npm start`。`.env.example` 列出可用的环境变量。

## 输入、操作与输出

- 单声道 16 位 PCM WAV，8–48 kHz，最长 12 秒且至多 1.2 MB。模板和帧参数可在 JSON 中调整。
- 首页自动加载合成样例。可用页面参数重新计算，也可展开「编辑计算输入」，修改 JSON 后点击「应用 JSON」。
- 包含区间、得分、速度、包络和频谱摘要的 JSON。可从候选区间的起点回听，浏览器近似停止。
- `GET /api/canopy-motif/example` 返回可提交的样例。`POST /api/canopy-motif/scan` 接收 `application/json`。

## 验证

```sh
npm run build
npm run check
npm run verify:http
```

构建检查所有 JavaScript 模块语法并加载代表性样例。领域检查运行 10 项确定性算例，HTTP 冒烟检查调用同一服务入口。样例为合成录音。实地物种归因、设备端流式解码和大规模录音处理留待后续。

## 复听与合辑

在页面的「复听与合辑」区域载入样例后，可以编辑输入 JSON 并重新运行。HTTP 客户端可用 `GET /api/canopy-motif/listening` 获取样例输入，向同一地址 `POST` JSON 获取计算结果。原有样例与计算端点继续可用。

- **原音区间屏蔽**。屏蔽先于候选竞争，触及屏蔽区的候选被排除。原候选落入屏蔽区时拒绝接受记录。
- **复听决定与合辑**。接受项按原音顺序输出 WAV 和源采样映射。无效或冲突决定不能进入合辑。

导出文件名为 `listening-montage.wav`。
