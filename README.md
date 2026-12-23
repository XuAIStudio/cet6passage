# 六级长文 · CET6 Passage

用主题阅读背英语六级单词：41 章中英对照长文，覆盖词表 2140 词，支持点词释义、生词本和间隔复习。

**[在线使用 V2](https://xuxinling-03.github.io/cet6passage/) · [回看 V1](https://xuxinling-03.github.io/cet6passage/legacy/v1/) · [版本对比](https://github.com/xuxinling-03/cet6passage/compare/v1.0.0...v2.0.0)**

## 两次迭代

| 版本 | 主要变化 | 源码快照 | 原始网站 |
| --- | --- | --- | --- |
| V1 | 单文件长文、中英对照、CEFR 彩色词汇与悬停释义、覆盖统计 | [v1.0.0](https://github.com/xuxinling-03/cet6passage/tree/v1.0.0)；最新分支内也保留 `legacy/v1/index.html` | [Netlify](https://cet6passage.netlify.app/) |
| V2 | 分章节阅读、点词查义及发音、标记认识、生词本与间隔复习、词表搜索、阅读进度、外观设置、记录导入导出、PWA 与离线缓存 | [v2.0.0](https://github.com/xuxinling-03/cet6passage/tree/v2.0.0)；主分支根目录为 V2 | [改进版原站](https://www.horonistech.com/demo/01001a6d632c/) |

两个版本从已上线网站导入。提交按 V1 → V2 排列，标签固定各版完整快照；提交日期是本次迁移日期，并非原始开发日期。原有 HTML、脚本、样式、数据、图标和字体按原文件保留。

## 本地运行

无需 npm、构建步骤、后端或 API 密钥。安装 Python 3 后，在仓库根目录运行：

```sh
python -m http.server 8000
```

打开 http://localhost:8000/ 使用 V2，打开 http://localhost:8000/legacy/v1/ 查看 V1。V2 使用 `fetch` 加载 JSON，请通过 HTTP 服务访问。第一版单文件也可以直接打开。

## 数据与隐私

学习记录保存在当前浏览器、当前站点域名的 `localStorage` 中，键名为 `cet6passage.v1`（这是存储格式名称，不是网页版本号）。项目没有账号系统或服务端同步。

从旧域名切换到 GitHub Pages 前，请先在第二版原站的“设置 → 学习记录 → 导出”保存 JSON，再到新站“导入”。清理浏览器数据或更换设备也应先备份。

发音优先请求有道在线接口，会发送所选单词；接口失败时尝试浏览器语音。字体和文章文件均已包含在仓库。离线缓存需先通过 HTTPS 打开网页；已访问过的章节可以离线阅读，未访问章节仍需联网。原版仅在 HTTPS 下注册 Service Worker，本地 HTTP 运行不启用离线缓存。

## 目录

```text
index.html / app.js / app.css   V2 页面与交互
data/index.json                章节目录与资料来源
data/words.json                2140 个词条、释义、等级与出现位置
data/ch1.json … ch41.json      41 章正文与中文翻译
sw.js / manifest.webmanifest   离线缓存与 PWA 配置
fonts/ / icons/                字体及图标
legacy/v1/index.html           V1 原始网页
```

## 开发与部署

修改交互可从 `app.js` 开始，样式在 `app.css`，内容在 `data/`。更新数据、字体或缓存资源时，同时更新 `sw.js` 的缓存版本 `V`，以及需要失效的 HTML 资源查询版本。

GitHub Pages 从 `main` 分支根目录发布，`.nojekyll` 保证按静态文件提供。也可以将仓库根目录部署到 Netlify 等静态托管平台。

提交前运行：

```sh
python scripts/check_integrity.py
node --check app.js
node --check sw.js
```

欢迎通过 Issue 提交词义、翻译、资料来源或功能问题，也欢迎 Pull Request。修改正文或词表时，请保持词条编号及出现位置索引一致，并同时校验 41 章内容。

## 许可

项目原创代码与内容采用 [MIT 许可证](LICENSE)。Literata 字体使用 SIL OFL 1.1；引用资料及在线发音服务遵循各自权利与条款，见 [第三方资源说明](THIRD_PARTY_NOTICES.md)。
