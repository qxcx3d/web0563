# 家庭整理计划

一个面向家庭场景的四周整理任务清单。页面提供任务搜索、状态筛选、进度统计、勾选状态本地保存和打印清单功能，可直接作为静态网站部署。

## 功能特性

- 内置 4 周、20 项家庭整理任务，按区域和周次组织。
- 展示整体完成率、每周完成数量和独立进度条。
- 支持按“全部 / 未完成 / 已完成”筛选，并可按任务关键词搜索。
- 勾选状态自动保存在浏览器 `localStorage` 中，刷新或重新打开页面不会丢失。
- 支持清空全部勾选，并在操作前进行二次确认。
- 提供响应式布局，适配手机和桌面浏览器。
- 内置打印样式，可通过浏览器打印为纸质清单。
- 纯前端实现，无后端服务、数据库、构建步骤或第三方运行时依赖。

## 技术栈

- HTML5
- CSS3
- 原生 JavaScript
- Cloudflare Workers Static Assets
- Wrangler 部署配置

## 目录结构

```text
.
├── site/
│   ├── index.html              # 页面结构
│   └── assets/
│       ├── app.js             # 渲染、搜索、筛选、进度和本地存储逻辑
│       ├── tasks.js           # 四周任务数据
│       ├── styles.css         # 页面样式及打印样式
│       └── favicon.svg        # 站点图标
├── wrangler.jsonc             # Cloudflare Workers 静态资源配置
└── README.md
```

## 本地运行

由于页面没有使用 `fetch`、ES Module 或其他需要 HTTP 协议的能力，可以直接双击 `site/index.html` 打开。

如需更接近线上环境，可在仓库根目录启动静态服务器：

```powershell
python -m http.server 8080
```

然后访问：

```text
http://localhost:8080/site/
```

也可以使用 Node.js 生态中的静态服务器：

```powershell
npx serve site
```

## 自定义任务

任务数据集中在 `site/assets/tasks.js` 的 `window.FAMILY_PLAN_TASKS` 数组中。每个周次包含标题、整理区域和任务列表：

```javascript
{
  id: "w1",
  title: "第 1 周",
  area: "玄关 & 客厅",
  tasks: [
    { id: "w1a", text: "清空鞋柜，只留当季常穿的鞋" }
  ]
}
```

任务 `id` 用于关联本地勾选状态。修改任务文案时可以保留原 ID；如果删除或修改 ID，对应旧勾选记录将无法匹配。

## 数据存储与隐私

页面只在当前浏览器的 `localStorage` 中保存勾选状态，存储键为：

```text
family-organize-plan-v1
```

本项目不会将任务数据、勾选记录或浏览行为发送到服务器，也不包含账号体系和跨设备同步能力。清除浏览器站点数据会同时清除勾选记录。

## 部署到 Cloudflare

当前使用 Wrangler 部署静态资源，配置如下：

```jsonc
{
  "name": "page",
  "compatibility_date": "2026-12-26",
  "assets": {
    "directory": "./site",
    "base_path": "/page",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "none"
  }
}
```

其中：

- `directory` 指定静态资源目录为 `site/`。
- `base_path` 将资源发布在 `/page` 路径下。
- `html_handling: "auto-trailing-slash"` 会自动处理目录尾斜杠和 `index.html` 匹配。
- 未匹配的资源不会回退到自定义 404 页面。

本地部署命令：

```powershell
npx wrangler deploy
```

如果使用 Cloudflare Workers Builds 连接 GitHub 仓库，可采用以下配置：

- 生产分支：`main`
- 构建命令：留空
- 部署命令：`npx wrangler deploy`
- 根目录：`/`

如果通过自定义域名访问，还需要在 Cloudflare 中配置对应路由，例如：

```text
*.example.com/page/*
```

如需同时兼容不带尾斜杠的 `/page`，可额外配置精确路径路由，或依赖 Cloudflare 的尾斜杠重定向能力。

## 浏览器兼容

建议使用近期版本的 Chrome、Edge、Firefox 或 Safari。页面依赖的主要能力包括：

- `localStorage`
- `JSON.parse` / `JSON.stringify`
- `document.querySelector`
- `Array.prototype.forEach`
- 基础 CSS Flexbox、Grid 和媒体查询

## 贡献

欢迎提交 Issue 或 Pull Request。建议先在本地确认页面功能和打印效果，再提交修改。

## 许可证

当前仓库未声明开源许可证。如需二次分发、商用或公开使用，请先确认对应授权条款。
