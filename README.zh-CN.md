# ease2K · 个人主页

[English](README.md) | **简体中文**

[访问中文网站](https://ease2k.github.io/zh.html) · [English site](https://ease2k.github.io/)

中英文作品集使用 Astro 静态生成，包含四个项目详情、竞赛记录、交互实验和可打印简历。只有三个实验详情页在浏览器中加载 React。

## 本地预览

使用 Node.js 24 或 26 和 Google Chrome。在 Linux 上导出简历需安装中文字体。

```sh
npm ci
npm run check
npm test
npm run build
npm run browser
npm run preview
```

开发时运行 `npm run dev`。PDF、站点地图及旧版中文入口 `/zh.html` 由生产构建生成，可通过 preview 检查。

## 内容和发布

- 同步维护[中文](src/data/zh.json)与[英文](src/data/en.json)资料。路由和导航见 [site.ts](src/site.ts)。
- 运行 `npm run refresh` 刷新公开文章标题、竞赛 Rating 和 GitHub 贡献等级。所有来源均通过校验后才写入快照。常规本地构建直接使用已保存的数据。
- 首次合并改造前，需将 GitHub Pages 发布来源切换为 **GitHub Actions**。[工作流](.github/workflows/pages.yml) 对 PR 只做验证，仅发布 main 构建的 `dist/`。每天北京时间 00:23 触发数据刷新。刷新失败时保留上一次上线的站点。
