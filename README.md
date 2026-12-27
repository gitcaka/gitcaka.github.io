# 曹武康 · Wukang Cao

[个人主页](https://gitcaka.github.io/) · [项目集](https://gitcaka.github.io/projects/) · [简历](https://gitcaka.github.io/resume/)

首页是一幅可以点击的重庆像素天台。点测试车、机械臂、显示器和人物可打开介绍，按 Esc 关闭。点击猫可以打招呼。作品、简历、介绍和联系信息也能通过正常导航访问。

## 首页动画

- `public/media/rooftop.webp` 是天台原画，逻辑坐标为 1672 × 941。`components/rooftop-tour.tsx` 提供中英文介绍与跳转。`app/rooftop.css` 负责响应式构图、按钮位置和弹窗。
- `components/skyline.tsx` 负责切换黄昏和夜间色调、动画时钟和播放控制。`lib/rooftop` 按坐标绘制缆车、轮船、水面、人物细节和流星。更新插画后需同步调整交互区域与动画坐标。
- “关于我”中的明信片使用独立的重庆日夜插画，由 `components/postcard.tsx` 和 `lib/skyline` 驱动。打开明信片后才会启动动画。
- 背景动画开关会保存在浏览器的 `wc-scenery` 中。默认跟随系统减少动态效果设置，切到后台或天台离开视口时暂停绘制。音乐由 Web Audio 合成，需要点击后才会播放。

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
