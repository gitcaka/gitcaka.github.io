# 曹武康 · Wukang Cao

[个人主页](https://gitcaka.github.io/) · [项目集](https://gitcaka.github.io/projects/) · [简历](https://gitcaka.github.io/resume/)

《山城奇遇》从长江索道出发。点击车厢里的我可以聊天，点小橘可以摸摸它。访客可以扮演橘猫，在江边游戏地图里走动、聊天、闯三关。也可直接浏览项目和简历。

## 游戏

- 进入 `/#play`，用方向键或 WASD 移动，靠近场景后按 E 互动。点店铺会自动寻路。手机可以使用方向键、上方三个入口和任务手册。Esc 从关卡回到广场，再按一次返回主页。
- `/#play-car` 共享视野、及时刹车并等待行人通过。`/#play-arm` 移动吸盘，把包裹放到车上。`/#play-screen` 旋转线路连接摄像头和显示器。三个小游戏均为项目主题的简化演示，项目实测内容在奖励卡片的作品链接中。
- `/#play-host` 和 `/#play-park` 前往人物和小亭。站内链接、邮件、简历无需通关。各星章在浏览器 `wc-plaza-stars-v1` 中保存，任务手册可重置。未完成的单关回到广场后重新开始。
- `components/game/world.ts` 维护逻辑地图、交互点、奖励和寻路。`walk.tsx` 负责移动和取景，`sprites.tsx`、`effects.tsx` 绘制角色和烟花，`adventure.tsx` 与 `album.tsx` 负责对话、存档和奖励。关卡和样式分别在 `components/game` 和 `app` 下的 driving、parcel、signal 文件。更换 `public/media/riverside.webp` 和 `riverside-night.webp` 后需要检查坐标。
- 在仓库根目录执行 `node --experimental-strip-types scripts/check-plaza.mjs` 回归检查地图路径。手工验收时分别用键盘和触屏走通三关，核对失败重试、切换语言、刷新续玩、通关烟花、重置记录和退出。

## 首页动画

- 开场和广场均为预渲染的微缩场景。索道横版 `public/media/skyride.webp` 与江边广场使用 1672 × 941 坐标。手机竖版 `skyride-tall.webp` 使用 941 × 1672 坐标，在宽高比 ≤ 17:20 时启用。各图有独立的 `-night.webp` 夜景。日夜两个版本的交互位置需对齐。
- `components/skyride.tsx` 提供中英文介绍与互动。`app/skyride.css` 维护响应式布局和触摸区域。`components/skyline.tsx` 负责选择光景、动画时钟和播放控制。`lib/river-sky.ts` 在画面上绘制飞鸟、小船、江面高光和流星。换图后需同步调整交互区域与动画坐标。
- “关于我”中的明信片使用独立的重庆日夜插画，由 `components/postcard.tsx` 和 `lib/skyline` 驱动。打开明信片后才会启动动画。
- 背景动画开关会保存在浏览器的 `wc-scenery` 中。默认跟随系统减少动态效果设置，切到后台或索道离开视口时暂停绘制。音乐由 Web Audio 合成，需要点击后才会播放。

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
