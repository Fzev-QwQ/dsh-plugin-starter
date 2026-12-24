# DSH 插件模板

一个无构建、无依赖的 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 插件模板，可以直接 fork、改名并发布。示例功能是在输入框下方实时显示当前消息草稿的字符数；在你修改元数据之前，**插件**页面会把它显示为“草稿字符计数（模板）”（英文为 “Draft counter (starter)”）。

示例只使用公开的扩展点：bundle patch、按需加载的 Client 模块、宿主模块表提供的 React、Client slot，以及 Client locale 服务。

> English README: [README.md](README.md)。`README.md` 同时是**插件**详情页默认显示的回退文档；`README.zh.md` 是给 GitHub 读者看的中文说明，DSH 的详情页不会自动选择它。

## 环境要求

- DeepSeek Harness **0.2.2-rc.5**（Desktop 或 Web 的 Web 界面），或其他兼容的 0.2.x 版本。
- 往 profile 安装插件需要一个包管理器：DSH Desktop 自带；Web 部署需要在 `PATH` 中有 `pnpm`，或配置了显式的 `pnpmCommand`。
- 从 GitHub 仓库地址安装时，DeepSeek Harness 需要能调用 Git。
- 可选的 `npm run check` 脚本需要 Node.js 20 或更高版本。

## 安装

### 从 GitHub 安装

1. 把这个文件夹推送到一个公开的 GitHub 仓库，例如 `your-name/dsh-plugin-starter`。
2. 在 DeepSeek Harness 中打开 **插件**，选择 **添加插件**。对话框要求输入插件的包名、GitHub 仓库地址或本地目录路径。
3. 输入 Git 地址：

   ```text
   github:your-name/dsh-plugin-starter
   ```

   需要固定到某个提交时使用 `github:your-name/dsh-plugin-starter#<40 位 commit SHA>`。
4. 保持 bundle 为启用状态；如果条目还没出现，刷新页面。然后打开一个会话，在输入框里输入文字，字符数会出现在输入框下方的统计信息旁边。

从 Git 地址安装会让 DeepSeek Harness 拉取仓库并运行包管理器。这种只有纯 JavaScript 代码的插件没有安装脚本，也不需要构建。

### 从本地文件夹安装

1. 打开 **插件** → **添加插件**。
2. 输入这个文件夹的绝对路径（包含 `package.json` 的那一层），例如 `C:\work\dsh-plugin-starter`。对话框是文本输入框，不会弹出文件夹选择器。
3. 保持 bundle 为启用状态；如果条目还没出现，刷新页面。

本地安装是链接这个文件夹，不是复制。修改代码后，重新启用 bundle 或重启 DeepSeek Harness，再刷新页面，让新文件生效。

> 界面文案跟随 DSH 的语言设置。英文界面中对应的是 **Plugins** → **Add plugin**，输入相同的路径或地址。

## 使用

在会话的输入框里输入内容，计数会显示当前草稿的字符数，草稿为空时不显示。它统计草稿里的每一个字符，包括空格和换行。计数按用户感知的字符（grapheme cluster，使用 `Intl.Segmenter`）计算，所以组合 emoji、国旗、带肤色修饰符的 emoji 都算一个字符。

这个条目挂在 `conversation.composer.dock` 上。DSH 只在对话中的底部输入框渲染这个 dock；全新的、还没有消息的会话使用居中的开始界面，不会渲染它。发送第一条消息，或打开一个已有内容的会话，就能看到计数。内置的活动、用量统计也使用同一个 dock。

可见文案来自 `client.js` 里的 `dictionaries`，不是 locale 元数据文件：

- `locale/en.json` 和 `locale/zh.json` 提供 **插件** 页面和插件行显示的 `meta.title`、`meta.description`。
- `client.js` 的 `dictionaries` 通过 `ctx.locale.register(...)` 注册，提供界面上的可见文案。
- 其他界面语言会沿语言回退链回退到英文。要给某种语言提供专门文案，就在 `dictionaries` 里加上对应语言。示例使用手写的 `one`/`other` 两个键和 `count === 1`；如果某种语言有更多复数分类，需要增加对应的键，或使用 `Intl.PluralRules`。

## 改成你自己的插件

fork 之后按这个清单修改：

1. **给包改名。** 下面三处必须一致：
   - `package.json` 的 `name`
   - `cordis.patch.yml` 中该行的 `name`；同时把该行的 `id` 改成唯一值（模板里这两项都用了 `dsh-plugin-starter`）
   - `client.js` 顶部的 `PACKAGE` 常量，它必须等于包名

   `client.js` 里的 loader id、locale 命名空间、slot 条目 id、effect 标签都由 `PACKAGE` 派生，所以会跟着它一起变。patch 行的 `id` 不要求等于包名，只要在 profile 内唯一即可。改完名字后，记得把显示标题、描述、README 和图标也改成你自己的功能说明。
2. **替换示例界面。** 改写 `client.js` 里的 `DraftCounter`、字典和 slot 注册。保留注册时的 `locale` 选项，让 slot 注入 `t`；所有可见文字都通过 `t` 翻译；继续用 `--dsw-alias-*` 和 DSH 的排版变量写样式，使插件跟随浅色和深色主题。通过 `ctx.slots`、`ctx.locale`、`ctx.effect` 注册的资源会在插件停用或重载时被清理。示例里的外层容器加内层标签结构，是为了让较长的译文被截断而不是撑破 dock。新增的代码要放在文件最外层的函数里（或 `factory` 里）：DSH 会把各个客户端模块拼接成 classic script，顶层的 `const`、`let`、`class` 声明会变成全局绑定，可能在之后的热重载时抛出重复声明错误。
3. **把 Host 端功能放进 `index.js`。** Host 半部分运行在 DeepSeek Harness 进程里，拥有用户权限，适合用来注册工具、命令、系统提示词段落、服务或配置。本示例故意不注册任何 Host 端内容。
4. **更新显示元数据和详情页内容。** 为你提供的每种语言写自己的 `meta.title` 和 `meta.description`，只描述插件实际做到的事。**插件**详情页会回退到 `README.md`；`README.zh.md` 不会被自动选中。如果要让不同语言显示不同的详情内容，就在对应 locale 文件里声明 `meta.detail`，确保被引用的文档存在，把文档及其所在目录加入 `files`，并遵守 DSH 的插件详情规则（详情文档只包含一张功能图片）。如果描述和 README 已经够用，就不要声明 `meta.detail`。
5. **替换图标。** `icon.svg` 是原创的 36 × 36 图标。保持它自包含（不要脚本、事件处理器、样式表、外链图片或字体），并保留 `./icon` 导出。PNG、JPEG、WebP 图标也可以，大小不超过 256 KiB。
6. **改版权人。** 把 `LICENSE` 里的 `Your Name` 换成你的名字。
7. **每次发布递增版本**，并让 `engines.dsh` 如实反映你依赖的 API。只有测试过新版本 DSH 之后才放宽范围。

改完名字后运行静态检查：

```sh
npm run check
```

它会用 `node --check` 检查两个 JavaScript 文件，并核对 manifest、patch 行和 `PACKAGE` 常量是否使用同一个包名，运行时文件是否都列进了 `files`，每个 `locale/*.json` 是否有标题和描述，以及图标是否为小于 256 KiB 的 SVG。它不会渲染界面，也不会测量图标的实际显示效果。

## 持续集成

[`.github/workflows/check.yml`](.github/workflows/check.yml) 会在每次 push 和 pull request 时用 Node.js 22 运行 `npm run check`。插件没有依赖，所以不需要安装步骤。

推送之后，你可以给 README 加一个状态徽章；先把 `<you>` 和 `<repo>` 换成你的 GitHub 用户名和仓库名：

```markdown
[![Check](https://github.com/<you>/<repo>/actions/workflows/check.yml/badge.svg)](https://github.com/<you>/<repo>/actions/workflows/check.yml)
```

## 文件说明

| 文件 | 作用 |
| --- | --- |
| `package.json` | 清单：声明 bundle patch、Client 模块、导出、显示资源与 `engines.dsh`。 |
| `cordis.patch.yml` | 插入插件行的 Loader patch。 |
| `index.js` | Host 半部分（`apply(ctx)`）；本模板中故意留空。 |
| `client.js` | 浏览器半部分：懒加载模块注册、locale 字典、slot 条目、字符计数和 React 组件。 |
| `locale/en.json`、`locale/zh.json` | **插件**页面读取的显示元数据。 |
| `icon.svg` | 通过 `./icon` 导出的插件图标。 |
| `scripts/check.mjs` | `npm run check` 使用的静态检查脚本，不随 npm 包发布。 |
| `.github/workflows/check.yml` | GitHub Actions 工作流，在 push 和 pull request 时运行 `npm run check`。 |
| `README.md` | 英文文档，也是**插件**详情页的回退文档。 |
| `README.zh.md` | 供 GitHub 读者阅读的中文文档；**插件**详情页不会自动选择它。 |
| `LICENSE` | MIT 许可证模板。 |

## 工作原理

- `package.json` 声明了 `dsh.bundle.patch`，DeepSeek Harness 因此把这个包当作 bundle，patch 会插入一行以包名命名的 Host 插件。
- `dsh.client` 告诉 Web 宿主在浏览器中加载这个包的 `./client` 模块。`client.js` 调用 `window.__ModuleLoader__.load` 注册一个懒加载工厂，id 必须等于包名（模板把它保存在 `PACKAGE` 里）。React 由宿主模块表通过 `require('react')` 提供。
- 工厂返回 `{ inject, apply }`。`inject` 列出浏览器半部分需要的 Client 服务（这里是 `slots`、`locale`）。`apply(ctx)` 用 effect 注册字典，并在 `conversation.composer.dock` 这个输入框下方的列表中注册一个条目。
- slot 会提供标准的会话 props。计数组件用 `useInput(state => state.draft)` 读取草稿，在没有内容时返回 `null`，因此不会改变输入框下方原有的布局。`t` 是绑定到条目 `locale` 命名空间的翻译函数。命名空间直接使用包名，所以两个 fork 同时安装时不会互相覆盖字典。
- 工厂里不要有 `apply` 之外的副作用。注册项和定时器都放在 `apply` 中，并通过 context 清理，本示例就是这样做的。
- 客户端模块会被拼接成 classic script，而不是 ES 模块。本模板把 `client.js` 包在一个外层函数里，让 `PACKAGE` 常量和工厂不进入全局作用域；修改文件时请保留这层包装。

你要用的 slot 目录、服务方法签名和主题 token，以当前安装的 DeepSeek Harness 自带的插件开发检查工具或文档为准。

## 上传到 GitHub

1. 在 GitHub 上新建仓库（可以顺便勾选作为 template 仓库）。
2. 在这个文件夹里执行：

   ```sh
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```

3. 创建仓库后，如果准备发布到 npm，可以在 `package.json` 中补上 `repository`、`homepage` 和 `bugs` 地址。
4. 用 `github:<you>/<repo>` 地址安装，或者发布到 npm（见下文）。

## 发布到 npm

- 先检查会被打包的文件：`npm pack --dry-run`。
- 执行 `npm publish`（先 `npm login`；如果包名带 scope，加上 `"publishConfig": { "access": "public" }`）。
- 选一个在 npm 上还没被占用的包名。只通过本地或 GitHub 分发时，不需要发布到 npm。

## 兼容性

基于 DeepSeek Harness 0.2.2-rc.5 构建和检查。清单中 `engines.dsh` 为 `>=0.2.2-rc.5 <0.3.0`。Web 界面插件依赖 DSH 暴露的 Client slot 和服务，因此升级 DeepSeek Harness 之后，请先重新检查 `conversation.composer.dock` 和标准 slot props，再放宽版本范围。

## 许可证

MIT，见 [LICENSE](LICENSE)。
