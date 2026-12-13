'use client';

import { projects } from '@/content/projects';
import type { LocalizedText, Project } from '@/content/types';
import { useSite } from '@/components/site-context';

interface ProjectImage {
  src: string;
  width: number;
  height: number;
  description: LocalizedText;
}

const images: Partial<Record<string, ProjectImage>> = {
  'coop-vlm': {
    src: '/media/carla.webp',
    width: 1400,
    height: 526,
    description: {
      zh: 'CARLA 仿真中的双车视角',
      en: 'The same simulation from two vehicles in CARLA',
    },
  },
  'zero-shot-spillage': {
    src: '/media/road.webp',
    width: 1280,
    height: 600,
    description: {
      zh: '道路抛洒物预警项目中的测试车辆',
      en: 'The test vehicle used for road debris detection',
    },
  },
  'ros-logistics': {
    src: '/media/robot.webp',
    width: 1024,
    height: 576,
    description: {
      zh: '移动机械臂在物流测试场地内运行',
      en: 'The mobile manipulator in the logistics test area',
    },
  },
};

export function ProjectPhoto({ project }: { project: Project }) {
  const { language } = useSite();
  const image = images[project.id];
  if (!image) return null;
  return (
    <figure className="archive-photo">
      <img
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.description[language]}
      />
      <figcaption>{image.description[language]}</figcaption>
    </figure>
  );
}

const withPhotos = projects.filter((project) => images[project.id]);
const otherProjects = projects.filter((project) => !images[project.id]);

export function ProjectsPage() {
  const { language } = useSite();
  const zh = language === 'zh';
  return (
    <main id="top" className="archive">
      <header className="archive-head">
        <h1>{zh ? '项目集' : 'Projects'}</h1>
        <p>
          {zh
            ? '从模拟路口到真实测试场地，我用相机、代码和传感器，探索车和机器人怎样感知周围的世界。'
            : 'I work with cameras, code and sensors to understand how vehicles and robots perceive their surroundings, from simulated intersections to physical test tracks.'}
        </p>
      </header>
      <ul className="archive-strip">
        {withPhotos.map((project) => (
          <li key={project.id}>
            <a href={'/projects/' + project.slug + '/'}>
              <ProjectPhoto project={project} />
              <span>{project.period?.[language]}</span>
              <h2>{project.title[language]}</h2>
            </a>
          </li>
        ))}
      </ul>
      <section className="archive-rows">
        <h2>{zh ? '更多项目' : 'More projects'}</h2>
        <ul>
          {otherProjects.map((project) => (
            <li key={project.id}>
              <a href={'/projects/' + project.slug + '/'}>
                <h3>{project.title[language]}</h3>
                <span>{project.category[language]}</span>
                <span>{project.period?.[language]}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
