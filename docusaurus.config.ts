import {createRequire} from 'node:module';
import type * as Preset from '@docusaurus/preset-classic';
import type {Config} from '@docusaurus/types';

const require = createRequire(import.meta.url);

const config: Config = {
  title: 'CloudOps Hub Docs',
  tagline: '云原生技术文档与实践',
  favicon: 'img/favicon.svg',
  future: {
    v4: true,
    faster: false,
  },
  url: 'http://localhost:4325',
  baseUrl: '/',
  organizationName: 'local',
  projectName: 'astrobuild',
  onBrokenLinks: 'throw',
  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans'],
  },
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  stylesheets: [
    'https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Noto+Sans+SC:wght@400;500;700;800&display=swap',
  ],
  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      } satisfies Preset.Options,
    ],
  ],
  themeConfig: {
    navbar: {
      title: 'CloudOps Hub',
      logo: {
        alt: 'CloudOps Hub Logo',
        src: 'img/cloudops-logo.svg',
      },
      items: [
        {type: 'doc', docId: 'cloud-native/index', label: '云原生', position: 'left'},
        {type: 'doc', docId: 'middleware/index', label: '中间件', position: 'left'},
        {type: 'doc', docId: 'devops/index', label: 'DevOps', position: 'left'},
        {type: 'doc', docId: 'worklog/index', label: '工作日志', position: 'left'},
        {type: 'doc', docId: 'about/index', label: '关于我', position: 'left'},
      ],
    },
    footer: {
      style: 'dark',
      copyright: 'CloudOps Hub',
    },
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: true,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
