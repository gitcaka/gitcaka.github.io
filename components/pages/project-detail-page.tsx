'use client';

import { projects } from '@/content/projects';
import type { Project } from '@/content/types';
import { useSite } from '@/components/site-context';
import { ProjectPhoto } from './projects-page';

const introductions: Record<string, { zh: string; en: string }> = {
  'coop-vlm': {
    zh: '两辆车在同一个路口看到的景象不同。我在 CARLA 里测试它们如何借助多模态模型交流观察结果，并根据对方的信息调整行驶轨迹。',
    en: 'Two cars at the same junction see different things. In CARLA, I tested how they could share observations through a multimodal model and adjust their trajectories.',
  },
  'zero-shot-spillage': {
    zh: '相机拍到了一个陌生物体。它在车道里，还是在路边？我把障碍物检测和道路分割结合起来，让车辆只接收与行车区域有关的预警。',
    en: 'A camera spots an unfamiliar object. Is it in the lane or on the verge? I combined object detection with road segmentation to focus warnings on the drivable area.',
  },
  'ros-logistics': {
    zh: '让一台移动机械臂找到快递、吸取包裹，再把它放进后备箱。车停在哪儿、相机看到什么、机械臂能伸多远，都要算在一起。',
    en: 'A mobile robot locates a parcel, picks it up and places it in a car trunk. The challenge is to reconcile where the base stops, what the camera sees and how far the arm can reach.',
  },
};

export function ProjectDetailPage({ project }: { project: Project }) {
  const { language } = useSite();
  const zh = language === 'zh';
  const next =
    projects[
      (projects.findIndex((item) => item.id === project.id) + 1) %
        projects.length
    ];
  const { problem, route, implementation, challenge, solution, result } =
    project.details;
  const sections = [
    [zh ? '我的工作' : 'My role', [project.role]],
    [zh ? '问题与思路' : 'The approach', [problem, route]],
    [
      zh ? '实现与调试' : 'Getting it working',
      [implementation, challenge, solution],
    ],
    [zh ? '验证结果' : 'Results', [result]],
  ] as const;
  const links = [
    [zh ? '项目代码' : 'Source code', project.repository],
    [zh ? '在线演示' : 'Demo', project.demo],
    [zh ? '阅读论文' : 'Paper', project.paper],
  ] as const;
  const lead = introductions[project.id] ?? project.summary;
  const all = zh ? '全部项目' : 'All projects';
  return (
    <main id="top" className="archive archive-detail">
      <article>
        <header className="archive-head">
          <div className="archive-meta">
            <a href="/projects/">{all}</a>
            <span>{project.period?.[language]}</span>
          </div>
          <h1>{project.title[language]}</h1>
          <p>{lead[language]}</p>
        </header>
        <ProjectPhoto project={project} />
        <div className="archive-copy">
          {sections.map(([title, lines]) => (
            <section key={title}>
              <h2>{title}</h2>
              <div>
                {lines
                  .filter((line) => line[language] !== lead[language])
                  .map((line) => (
                    <p key={line.zh}>{line[language]}</p>
                  ))}
              </div>
            </section>
          ))}
          <section>
            <h2>{zh ? '技术与工具' : 'Tools'}</h2>
            <div>
              <p>{project.technologies.join(' · ')}</p>
              {links.map(
                ([label, href]) =>
                  href && (
                    <a href={href} key={href} rel="noreferrer" target="_blank">
                      {label}
                    </a>
                  ),
              )}
            </div>
          </section>
        </div>
      </article>
      <nav
        className="archive-next"
        aria-label={zh ? '浏览项目' : 'Browse projects'}
      >
        <a href="/projects/">{all}</a>
        <a href={'/projects/' + next.slug + '/'}>
          <span>{zh ? '下一个项目' : 'Next project'}</span>
          <strong>{next.title[language]}</strong>
        </a>
      </nav>
    </main>
  );
}
