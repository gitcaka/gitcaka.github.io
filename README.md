# 曹武康 · Wukang Cao

[个人主页](https://gitcaka.github.io/) · [项目集](https://gitcaka.github.io/projects/) · [简历](https://gitcaka.github.io/resume/)

首页以重庆江景为背景，向下可读项目、网页作品、自我介绍和联系方式。默认使用中文和日景，语言及光景偏好保存在访客的浏览器里。音乐由 Web Audio 合成，点击后才播放。

## 本地运行

需要 Node.js 22.13 或更新版。克隆仓库后运行以下命令。

```sh
npm ci
npm run dev
```

## 构建与发布

```sh
npx tsc --noEmit
npm run build:pages
python -m http.server 3010 --bind 127.0.0.1 --directory dist/client
```

本地预览地址为 [127.0.0.1:3010](http://127.0.0.1:3010/)。请从首页进入项目后刷新页面，检查深层链接。构建脚本为静态页面补齐目录索引，校验首页和关键资源，并生成 robots.txt、sitemap.xml 和 .nojekyll。

推送到 main 后，GitHub Actions 会重新安装依赖、检查类型、构建静态页面，最后将 dist/client 发布到 GitHub Pages。站点部署在根路径下。NEXT_PUBLIC_SITE_URL 用于生成元数据和站点地图。

## 维护内容

| 位置 | 用途 |
| --- | --- |
| components/pages/home-page.tsx | 问候、精选作品、网页预览、个人介绍和联系入口 |
| components/site-header.tsx 与 components/site-context.tsx | 导航、语言和主题 |
| components/river-sound.tsx | 环境音乐 |
| content/projects.ts | 项目资料，slug 用作公开网址 |
| content/portfolio.ts | 网页作品、简历项目和更新日期 |
| content/outputs.ts | 合著论文和竞赛奖项 |
| content/contact.ts | 公开邮箱与社交信息 |
| app/journal.css、app/archive.css、app/portfolio.css | 首页与全局导航、项目与成果、简历与打印样式 |
| public/media | 日夜插画、测试录像截帧和网页截图 |

简历内容依据 2026-11-11 更新的版本整理。公开版在浏览器内打印，可选择保存为 PDF。更新时只同步希望公开的材料，并明确每项数据对应的仿真或实机测试条件。

仓库保留旧页面的直接访问地址。docs/3d-portfolio-verification.md 仅记录上一版的测试过程。
