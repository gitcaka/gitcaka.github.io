import type { Metadata } from 'next';
import './globals.css';
import './portfolio.css';
import '@fontsource-variable/nunito';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/noto-sans-sc/900.css';
import './journal.css';
import './archive.css';
import './skyride.css';
import './adventure.css';
import './mascots.css';
import './driving.css';
import './parcel.css';
import './signal.css';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { SiteProviders } from '@/components/site-context';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://gitcaka.github.io';
const siteTitle = '曹武康 Wukang Cao · 个人主页';
const siteDescription =
  '我是曹武康，在重庆交通大学读交通运输硕士。这里记录了我在自动驾驶、机器人和网页开发中的作品与经历。';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: '/favicon.svg' },
  title: {
    default: siteTitle,
    template: '%s · 曹武康 Wukang Cao',
  },
  description: siteDescription,
  applicationName: 'Wukang Cao Personal Portfolio',
  keywords: [
    'Cooperative Perception',
    'Intelligent Connected Vehicles',
    'Autonomous Driving',
    'Computer Vision',
    'CARLA',
    'ROS',
    'Multimodal Reasoning',
    'Robotics',
  ],
  authors: [{ name: 'Wukang Cao' }],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    url: '/',
    title: siteTitle,
    description: siteDescription,
    siteName: '曹武康 · Wukang Cao',
    locale: 'zh_CN',
    alternateLocale: ['en_US'],
    images: [
      {
        url: '/og.jpg',
        width: 1200,
        height: 630,
        alt: '从重庆出发 · 曹武康 Wukang Cao',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wukang Cao · Personal portfolio',
    description:
      'Projects and stories from Chongqing, covering self-driving cars, robotics and web development.',
    images: ['/og.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <SiteProviders>
          <SiteHeader />
          {children}
          <SiteFooter />
        </SiteProviders>
      </body>
    </html>
  );
}
