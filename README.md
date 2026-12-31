# VCTI · Vibe-Coder Type Indicator

[测测你的编程人格](https://teddyhuang-00.github.io/VCTI/)

20 道题，约 3 分钟。从接手需求到发布上线，看看自己平时怎样做决定。结果包含 16 种常规人格和 6 种隐藏人格。仅供娱乐，结果不代表技术水平。

## 四个维度

| 维度     | 左侧         | 右侧         |
| -------- | ------------ | ------------ |
| 实现方式 | M · 亲手编写 | A · AI 协作  |
| 理解路径 | D · 原理推演 | V · 直觉探索 |
| 验证节奏 | R · 充分验证 | J · 快速试用 |
| 交付重心 | C · 代码维护 | P · 产品体验 |

每个维度包含四道七级陈述题和一道场景题。陈述题正反向各两道，换算到同一方向后与场景题等权相加。总分范围为 −15 到 15，正负号决定字母。平分时以场景题决定字母。图中的百分比为总分绝对值除以 15，表示离中线的距离。

题目分四组随机排列，每组以一道场景题收尾。网页可用数字键选择，用左右方向键回看。最后一题选定后仍可修改。进度保存在网页当前标签页或小程序本机，完成或重新开始时清除。分享链接只携带人格和四维汇总数据，兼容旧版得分链接。

## 本地开发

准备 Bun、[just](https://just.systems/) 和 curl，在仓库根目录运行命令。首次构建网页会下载霞鹜字体到 `.cache/fonts`。浏览器测试还需要 Node.js。

| 命令                 | 用途                                                         |
| -------------------- | ------------------------------------------------------------ |
| `just dev-web`       | 启动 Astro 开发服务器                                        |
| `just dev-miniapp`   | 在浏览器中预览 Taro 小程序                                   |
| `just check`         | 运行两端类型检查、共享测试和 Biome 检查                      |
| `just test`          | 单独运行题库、计分、进度与链接测试                           |
| `just build-web`     | 构建静态网站到 `apps/web/dist`                               |
| `just build-miniapp` | 构建微信小程序到 `apps/miniapp/dist`，可用微信开发者工具打开 |
| `just build-h5`      | 构建浏览器版小程序到 `apps/miniapp/dist-h5`                  |

网页使用 React 19。Taro 4.3.3 的渲染器依赖 React 18，因此两个工作区分别指定版本。升级时请在浏览器中验证两端能正常进入问卷并生成结果图。

```sh
bun install --frozen-lockfile
bun run playwright-core install --only-shell chromium
just build-web build-h5
node scripts/smoke.mjs web
node scripts/smoke.mjs miniapp
```

部署到子目录时，构建前设置 `PUBLIC_SITE_URL` 和 `PUBLIC_BASE_PATH`。网站地址会写入分享图二维码。浏览器测试需要与构建使用相同的路径。

```sh
export PUBLIC_SITE_URL=https://teddyhuang-00.github.io
export PUBLIC_BASE_PATH=/VCTI/
just build-web
node scripts/smoke.mjs web
```

## 更新题目与插图

- [共享题库](packages/shared/src/domain/vcti/questions.ts)、[计分与链接](packages/shared/src/domain/vcti/scoring.ts) 和 [人格资料](packages/shared/src/domain/vcti/data.ts) 由网页和小程序共用。
- [角色原图](assets/archetypes) 为独立 SVG。修改时保持 256 × 256 画布。[首页风景](assets/landscape.svg) 与五个角色在构建时合成。
- `just assets` 同步网页 SVG 并生成微信 Canvas 所需的 PNG。启动和构建命令会自动执行这一步，生成目录无需提交。

## 许可与致谢

项目使用 [MIT 许可证](LICENSE)。字体使用霞鹜新晰黑与霞鹜文楷。SVG 角色根据原项目的 Nano Banana 插图重新绘制，原版界面参考 ElevenLabs。
