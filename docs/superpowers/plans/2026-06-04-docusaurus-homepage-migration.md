# Docusaurus Homepage Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Astro/Starlight runtime with Docusaurus 3.10.1 and reproduce the existing `/` homepage as a Docusaurus React page while keeping current homepage links alive.

**Architecture:** Boot Docusaurus against the markdown content under the default `docs` directory so existing homepage links keep resolving, but limit custom UI work to the homepage route. Translate `src/pages/index.astro` into React components backed by a static data module, reuse the Astro homepage CSS as the visual source of truth, and use Docusaurus color mode APIs instead of the current inline theme script.

**Tech Stack:** Docusaurus 3.10.1, React 19, TypeScript, Node built-in test runner, markdown docs in `docs`

---

## File Structure

- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `tsconfig.json`
- Create: `docusaurus.config.ts`
- Create: `sidebars.ts`
- Create: `src/pages/index.tsx`
- Create: `src/data/homepage.ts`
- Create: `src/components/home/Icon.tsx`
- Create: `src/components/home/HomePage.tsx`
- Create: `src/components/home/HomeHeader.tsx`
- Create: `src/components/home/HomeSearchDialog.tsx`
- Create: `src/components/home/HomeThemeToggle.tsx`
- Create: `src/components/home/sections/HeroSection.tsx`
- Create: `src/components/home/sections/TechStrip.tsx`
- Create: `src/components/home/sections/HotArticlesPanel.tsx`
- Create: `src/components/home/sections/LatestArticlesPanel.tsx`
- Create: `src/components/home/sections/RecentUpdatesPanel.tsx`
- Create: `src/components/home/sections/AboutPanel.tsx`
- Create: `src/components/home/sections/ValueStrip.tsx`
- Create: `src/css/home.css`
- Create: `src/css/custom.css`
- Create: `tests/docusaurus-smoke.test.mjs`
- Create: `tests/homepage-structure.test.mjs`
- Create: `tests/homepage-style-contract.test.mjs`
- Delete: `astro.config.mjs`
- Delete: `src/pages/index.astro`
- Delete: `src/components/home/Icon.astro`
- Delete: `src/components/site/HomeSearch.astro`
- Delete: `src/components/site/ProfileAvatarLink.astro`
- Delete: `src/components/site/SiteBrand.astro`
- Delete: `src/components/site/SiteNav.astro`
- Delete: `src/components/site/ThemeToggle.astro`
- Delete: `src/components/starlight/GlobalHeader.astro`
- Delete: `src/components/starlight/SectionPagination.astro`
- Delete: `src/components/starlight/SectionSidebar.astro`
- Delete: `src/components/starlight/SectionSidebarList.astro`
- Delete: `src/components/starlight/SectionSidebarRestorePoint.astro`
- Delete: `src/components/starlight/sectionNavigation.ts`
- Delete: `src/styles/home.css`
- Delete: `src/styles/site-header.css`
- Delete: `src/content/config.ts`
- Delete: `src/env.d.ts`

### Task 1: Replace Astro Runtime With Docusaurus Bootstrap

**Files:**
- Create: `tests/docusaurus-smoke.test.mjs`
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `tsconfig.json`
- Create: `docusaurus.config.ts`
- Create: `sidebars.ts`
- Create: `src/pages/index.tsx`
- Create: `src/css/custom.css`

- [ ] **Step 1: Write the failing smoke test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';

const readBuiltFile = (relativePath) => {
  const filePath = join(process.cwd(), 'build', relativePath);
  assert.equal(existsSync(filePath), true, `Missing build artifact: ${relativePath}`);
  return readFileSync(filePath, 'utf8');
};

test('homepage build artifact exists', () => {
  const html = readBuiltFile('index.html');
  assert.match(html, /CloudOps Hub/);
});

test('existing doc routes still build', () => {
  const aboutHtml = readBuiltFile('about/index.html');
  const kubeHtml = readBuiltFile('cloud-native/kubernetes/index.html');

  assert.match(aboutHtml, /关于本站/);
  assert.match(kubeHtml, /Kubernetes/);
});
```

- [ ] **Step 2: Run the smoke test to verify it fails**

Run: `npm run build && node --test tests/docusaurus-smoke.test.mjs`

Expected: FAIL because the current workspace still uses Astro scripts and does not produce a Docusaurus `build/` output.

- [ ] **Step 3: Replace the package runtime with a Docusaurus baseline**

Update `package.json` to:

```json
{
  "name": "astrobuild-docs",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "docusaurus start",
    "build": "docusaurus build",
    "serve": "docusaurus serve",
    "clear": "docusaurus clear",
    "docusaurus": "docusaurus"
  },
  "dependencies": {
    "@docusaurus/core": "^3.10.1",
    "@docusaurus/preset-classic": "^3.10.1",
    "@mdx-js/react": "^3.1.0",
    "clsx": "^2.1.1",
    "react": "^19.2.0",
    "react-dom": "^19.2.0"
  },
  "devDependencies": {
    "@docusaurus/tsconfig": "^3.10.1",
    "typescript": "^5.9.3"
  }
}
```

- [ ] **Step 4: Replace the TypeScript config with the Docusaurus baseline**

Update `tsconfig.json` to:

```json
{
  "extends": "@docusaurus/tsconfig",
  "compilerOptions": {
    "baseUrl": "."
  }
}
```

- [ ] **Step 5: Add the Docusaurus config and wire docs to the existing markdown content**

Create `docusaurus.config.ts` with:

```ts
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'CloudOps Hub',
  tagline: '云原生技术文档与实践',
  future: {
    v4: true,
  },
  url: 'http://localhost:4325',
  baseUrl: '/',
  organizationName: 'local',
  projectName: 'astrobuild',
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',
  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans'],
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
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],
  themeConfig: {
    navbar: {
      title: 'CloudOps Hub',
      items: [
        {to: '/', label: '首页', position: 'left'},
        {to: '/cloud-native/', label: '云原生', position: 'left'},
        {to: '/middleware/', label: '中间件', position: 'left'},
        {to: '/devops/', label: 'DevOps', position: 'left'},
        {to: '/worklog/ops-tools/', label: '工作日志', position: 'left'},
        {to: '/about/', label: '关于我', position: 'left'},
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
```

Create `sidebars.ts` with:

```ts
import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  tutorialSidebar: [{type: 'autogenerated', dirName: '.'}],
};

export default sidebars;
```

- [ ] **Step 6: Add the minimal global stylesheet and placeholder homepage so the site builds cleanly before the full translation**

Create `src/css/custom.css` with:

```css
:root {
  --ifm-font-family-base: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  --ifm-heading-font-family: "Manrope", "Noto Sans SC", sans-serif;
}
```

Create `src/pages/index.tsx` with:

```tsx
import Layout from '@theme/Layout';

export default function HomePage(): JSX.Element {
  return (
    <Layout title="CloudOps Hub | 云原生技术文档与实践" description="CloudOps Hub 首页迁移中">
      <main style={{padding: '4rem 1.5rem', textAlign: 'center'}}>
        <h1>CloudOps Hub</h1>
        <p>首页迁移到 Docusaurus 的骨架已经就位。</p>
      </main>
    </Layout>
  );
}
```

- [ ] **Step 7: Install dependencies and regenerate the lockfile**

Run: `npm install`

Expected: `added ... packages` and a fresh Docusaurus-compatible `package-lock.json`.

- [ ] **Step 8: Run the build and smoke test to verify the bootstrap passes**

Run: `npm run build && node --test tests/docusaurus-smoke.test.mjs`

Expected: PASS. `build/index.html`, `build/about/index.html`, and `build/cloud-native/kubernetes/index.html` should exist.

- [ ] **Step 9: Commit**

If this workspace is restored as a Git working tree, run:

```bash
git add package.json package-lock.json tsconfig.json docusaurus.config.ts sidebars.ts src/css/custom.css src/pages/index.tsx tests/docusaurus-smoke.test.mjs
git commit -m "chore: bootstrap docusaurus runtime"
```

### Task 2: Translate Homepage Data, Icons, and Structural Components

**Files:**
- Create: `tests/homepage-structure.test.mjs`
- Create: `src/data/homepage.ts`
- Create: `src/components/home/Icon.tsx`
- Create: `src/components/home/HomePage.tsx`
- Create: `src/components/home/HomeHeader.tsx`
- Create: `src/components/home/sections/HeroSection.tsx`
- Create: `src/components/home/sections/TechStrip.tsx`
- Modify: `src/pages/index.tsx`

- [ ] **Step 1: Write the failing homepage structure test**

Create `tests/homepage-structure.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const homepage = readFileSync(join(process.cwd(), 'build', 'index.html'), 'utf8');

test('homepage contains translated hero content', () => {
  assert.match(homepage, /专注<em>云原生<\/em>技术分享与实践/);
  assert.match(homepage, /开始阅读/);
  assert.match(homepage, /关于我/);
});

test('homepage contains translated navigation and tech strip', () => {
  assert.match(homepage, /主导航/);
  assert.match(homepage, /Kubernetes/);
  assert.match(homepage, /Prometheus/);
  assert.match(homepage, /查看更多技术分类/);
});
```

- [ ] **Step 2: Run the structure test to verify it fails**

Run: `npm run build && node --test tests/homepage-structure.test.mjs`

Expected: FAIL because the placeholder homepage does not yet contain the translated Astro structure.

- [ ] **Step 3: Move the Astro homepage data into a dedicated static module**

Create `src/data/homepage.ts` and export:

```ts
import {siteNavItems} from '../data/siteNavigation';

export {siteNavItems};

export const heroStats = [
  {icon: 'file', value: '128', label: '文章总数'},
  {icon: 'folder', value: '15', label: '分类'},
  {icon: 'eye', value: '25K+', label: '访问量'},
  {icon: 'share', value: '120', label: '分享数'},
] as const;

export const techItems = [
  {label: 'Kubernetes', href: '/cloud-native/kubernetes/', icon: 'https://cdn.simpleicons.org/kubernetes/326CE5'},
  {label: 'Prometheus', href: '/cloud-native/prometheus/', icon: 'https://cdn.simpleicons.org/prometheus/E6522C'},
  {label: 'Grafana', href: '/cloud-native/grafana/', icon: 'https://cdn.simpleicons.org/grafana/F46800'},
  {label: 'Alertmanager', href: '/cloud-native/alertmanager/', icon: 'https://cdn.simpleicons.org/prometheus/F43F5E'},
  {label: 'Docker', href: '/cloud-native/docker/', icon: 'https://cdn.simpleicons.org/docker/2496ED'},
  {label: 'ArgoCD', href: '/cloud-native/argocd/', icon: 'https://cdn.simpleicons.org/argo/EF7B4D'},
  {label: 'Argo Rollouts', href: '/cloud-native/argo-rollouts/', icon: 'https://cdn.simpleicons.org/argo/3B82F6'},
  {label: 'MySQL', href: '/middleware/mysql/', icon: 'https://cdn.simpleicons.org/mysql/4479A1'},
  {label: 'Elasticsearch', href: '/middleware/elasticsearch/', icon: 'https://cdn.simpleicons.org/elasticsearch/FFCC00'},
  {label: 'Redis', href: '/middleware/redis/', icon: 'https://cdn.simpleicons.org/redis/DC382D'},
  {label: 'Kafka', href: '/middleware/kafka/', icon: 'https://cdn.simpleicons.org/apachekafka/111827'},
  {label: 'GitLab', href: '/devops/gitlab/', icon: 'https://cdn.simpleicons.org/gitlab/FC6D26'},
  {label: 'Jenkins', href: '/devops/jenkins/', icon: 'https://cdn.simpleicons.org/jenkins/D24939'},
] as const;

export const hotArticles = [
  {rank: 1, title: 'Kubernetes Pod 创建流程详解', href: '/cloud-native/kubernetes/', tag: 'Kubernetes', tagClass: 'tag-blue', views: '3.2K'},
  {rank: 2, title: 'Prometheus 监控实战：从入门到精通', href: '/cloud-native/prometheus/', tag: 'Prometheus', tagClass: 'tag-orange', views: '2.1K'},
  {rank: 3, title: 'Grafana 可视化最佳实践', href: '/cloud-native/grafana/', tag: 'Grafana', tagClass: 'tag-orange', views: '1.8K'},
  {rank: 4, title: 'Docker 镜像构建与优化指南', href: '/cloud-native/docker/', tag: 'Docker', tagClass: 'tag-blue', views: '1.5K'},
  {rank: 5, title: 'ArgoCD 实现 GitOps 自动化部署', href: '/cloud-native/argocd/', tag: 'ArgoCD', tagClass: 'tag-green', views: '1.2K'},
] as const;
```

Continue the same file with `latestArticles`, `updates`, `socialLinks`, and `values`, copied one-to-one from `src/pages/index.astro`.

- [ ] **Step 4: Translate the icon component and homepage shell**

Create `src/components/home/Icon.tsx` by moving the exact `icons` SVG path record from `src/components/home/Icon.astro` into a React component:

```tsx
type IconProps = {
  name: string;
  size?: number | string;
  className?: string;
};

const icons: Record<string, string> = {
  // Copy the entire icon map from src/components/home/Icon.astro unchanged.
};

export default function Icon({name, size = 18, className}: IconProps): JSX.Element {
  const content = icons[name] ?? icons.home;

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{__html: content}}
    />
  );
}
```

Create `src/components/home/HomeHeader.tsx`:

```tsx
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {siteNavItems} from '../../data/homepage';
import Icon from './Icon';

type HomeHeaderProps = {
  searchTrigger: JSX.Element;
  themeToggle: JSX.Element;
};

const normalizePath = (path: string) => (path === '/' ? '/' : path.endsWith('/') ? path : `${path}/`);

export default function HomeHeader({searchTrigger, themeToggle}: HomeHeaderProps): JSX.Element {
  const location = useLocation();
  const currentPath = normalizePath(location.pathname);

  return (
    <header className="site-header float-in">
      <Link className="brand" to="/">
        <span className="brand-mark">
          <Icon name="cloud" size={24} />
        </span>
        <span className="brand-copy">
          <strong>CloudOps Hub</strong>
          <span>云原生技术文档与实践</span>
        </span>
      </Link>

      <nav className="site-nav" aria-label="主导航">
        {siteNavItems.map((item) => {
          const matchPrefix = normalizePath(item.matchPrefix ?? item.href);
          const href = normalizePath(item.href);
          const isActive = href === '/' ? currentPath === '/' : currentPath === href || currentPath.startsWith(matchPrefix);

          return (
            <Link key={item.href} className={`nav-link${isActive ? ' is-active' : ''}`} to={item.href}>
              <Icon className="nav-icon" name={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="header-actions">
        {searchTrigger}
        <span className="header-divider" aria-hidden="true" />
        {themeToggle}
        <Link className="avatar-button" to="/about/" aria-label="关于我">
          <span className="avatar-face" />
        </Link>
      </div>
    </header>
  );
}
```

Create `src/components/home/sections/HeroSection.tsx` and `src/components/home/sections/TechStrip.tsx` by transliterating the existing Astro markup into JSX, keeping the current class names intact and sourcing data from `src/data/homepage.ts`.

- [ ] **Step 5: Compose the homepage and replace the placeholder page**

Create `src/components/home/HomePage.tsx`:

```tsx
import {heroStats, techItems} from '../../data/homepage';
import HeroSection from './sections/HeroSection';
import TechStrip from './sections/TechStrip';

export default function HomePage(): JSX.Element {
  return (
    <div className="page-shell">
      <HeroSection heroStats={heroStats} />
      <TechStrip techItems={techItems} />
    </div>
  );
}
```

Replace `src/pages/index.tsx` with:

```tsx
import Layout from '@theme/Layout';
import HomePage from '../components/home/HomePage';

export default function IndexPage(): JSX.Element {
  return (
    <Layout
      title="CloudOps Hub | 云原生技术文档与实践"
      description="CloudOps Hub 云原生技术文档与实践，专注云原生、中间件与 DevOps 技术分享。">
      <HomePage />
    </Layout>
  );
}
```

- [ ] **Step 6: Run the build and structure test to verify the translated shell passes**

Run: `npm run build && node --test tests/homepage-structure.test.mjs`

Expected: PASS. The built homepage should now include the translated header, hero, and tech strip.

- [ ] **Step 7: Commit**

If Git metadata is available:

```bash
git add src/data/homepage.ts src/components/home/Icon.tsx src/components/home/HomePage.tsx src/components/home/HomeHeader.tsx src/components/home/sections/HeroSection.tsx src/components/home/sections/TechStrip.tsx src/pages/index.tsx tests/homepage-structure.test.mjs
git commit -m "feat: translate homepage shell to docusaurus"
```

### Task 3: Add Panels, Search Shell, and Docusaurus Color Mode Toggle

**Files:**
- Modify: `src/components/home/HomePage.tsx`
- Modify: `src/components/home/HomeHeader.tsx`
- Create: `src/components/home/HomeSearchDialog.tsx`
- Create: `src/components/home/HomeThemeToggle.tsx`
- Create: `src/components/home/sections/HotArticlesPanel.tsx`
- Create: `src/components/home/sections/LatestArticlesPanel.tsx`
- Create: `src/components/home/sections/RecentUpdatesPanel.tsx`
- Create: `src/components/home/sections/AboutPanel.tsx`
- Create: `src/components/home/sections/ValueStrip.tsx`

- [ ] **Step 1: Extend the failing homepage test to cover all remaining homepage sections**

Append to `tests/homepage-structure.test.mjs`:

```js
test('homepage contains translated content panels and search shell markers', () => {
  assert.match(homepage, /热门文章/);
  assert.match(homepage, /最新文章/);
  assert.match(homepage, /最近更新/);
  assert.match(homepage, /关于本站/);
  assert.match(homepage, /站点价值/);
  assert.match(homepage, /data-home-search-open/);
  assert.match(homepage, /data-home-theme-toggle/);
});
```

- [ ] **Step 2: Run the expanded structure test to verify it fails**

Run: `npm run build && node --test tests/homepage-structure.test.mjs`

Expected: FAIL because the remaining panels, search shell, and color mode toggle do not exist yet.

- [ ] **Step 3: Implement the search shell and Docusaurus-native theme toggle**

Create `src/components/home/HomeSearchDialog.tsx`:

```tsx
import {useEffect, useMemo, useState} from 'react';
import Icon from './Icon';

export default function HomeSearchDialog(): JSX.Element {
  const [open, setOpen] = useState(false);
  const isApple = useMemo(
    () => typeof navigator !== 'undefined' && /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform),
    [],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const hotkey = isApple ? event.metaKey : event.ctrlKey;
      if (hotkey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isApple]);

  return (
    <>
      <button className="search-trigger" type="button" data-home-search-open onClick={() => setOpen(true)}>
        <span className="search-copy">
          <Icon name="search" />
          <span>搜索文档、文章...</span>
        </span>
        <span className="shortcut-chip">{isApple ? '⌘K' : 'Ctrl K'}</span>
      </button>

      {open ? (
        <div className="home-search-dialog" role="dialog" aria-modal="true" aria-label="本地搜索">
          <div className="home-search-panel">
            <div className="home-search-toolbar">
              <label className="home-search-input-shell">
                <Icon name="search" className="home-search-input-icon" />
                <input className="home-search-input" type="search" placeholder="搜索文档、文章..." autoFocus />
              </label>
              <button className="home-search-close" type="button" onClick={() => setOpen(false)}>
                关闭
              </button>
            </div>
            <div className="home-search-meta">
              <p className="home-search-status">输入关键词开始搜索</p>
              <span className="home-search-shortcut-note">本地搜索</span>
            </div>
            <div className="home-search-results" />
          </div>
        </div>
      ) : null}
    </>
  );
}
```

Create `src/components/home/HomeThemeToggle.tsx`:

```tsx
import {useColorMode} from '@docusaurus/theme-common';
import Icon from './Icon';

export default function HomeThemeToggle(): JSX.Element {
  const {colorMode, setColorMode} = useColorMode();
  const nextMode = colorMode === 'dark' ? 'light' : 'dark';

  return (
    <button
      className="icon-button"
      type="button"
      aria-label="切换主题"
      data-home-theme-toggle
      onClick={() => setColorMode(nextMode)}>
      <Icon name="moon" />
    </button>
  );
}
```

Update `HomeHeader.tsx` to render the passed-in toggle in place of the Astro button.

Pass `<HomeSearchDialog />` and `<HomeThemeToggle />` into the header composition.

- [ ] **Step 4: Translate the remaining panels**

Create `HotArticlesPanel.tsx`, `LatestArticlesPanel.tsx`, `RecentUpdatesPanel.tsx`, `AboutPanel.tsx`, and `ValueStrip.tsx` by converting the exact Astro section markup into JSX and wiring them to `hotArticles`, `latestArticles`, `updates`, `socialLinks`, and `values` from `src/data/homepage.ts`.

Then expand `HomePage.tsx` to:

```tsx
import {useEffect} from 'react';
import HomeHeader from './HomeHeader';
import HomeSearchDialog from './HomeSearchDialog';
import HomeThemeToggle from './HomeThemeToggle';
import HotArticlesPanel from './sections/HotArticlesPanel';
import LatestArticlesPanel from './sections/LatestArticlesPanel';
import RecentUpdatesPanel from './sections/RecentUpdatesPanel';
import AboutPanel from './sections/AboutPanel';
import ValueStrip from './sections/ValueStrip';

export default function HomePage(): JSX.Element {
  useEffect(() => {
    document.body.classList.add('homepage-route');
    return () => document.body.classList.remove('homepage-route');
  }, []);

  return (
    <div className="home-page">
      <div className="page-shell">
        <HomeHeader searchTrigger={<HomeSearchDialog />} themeToggle={<HomeThemeToggle />} />
        <main>
          <HeroSection heroStats={heroStats} />
          <TechStrip techItems={techItems} />
          <section className="content-grid">
            <HotArticlesPanel items={hotArticles} />
            <LatestArticlesPanel items={latestArticles} />
            <aside className="side-stack">
              <RecentUpdatesPanel items={updates} />
              <AboutPanel links={socialLinks} />
            </aside>
          </section>
          <ValueStrip items={values} />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Run the build and expanded structure test to verify the full homepage markup passes**

Run: `npm run build && node --test tests/homepage-structure.test.mjs`

Expected: PASS. The built homepage should now contain the same major sections and interaction markers as the Astro version.

- [ ] **Step 6: Commit**

If Git metadata is available:

```bash
git add src/components/home/HomeHeader.tsx src/components/home/HomeSearchDialog.tsx src/components/home/HomeThemeToggle.tsx src/components/home/sections/HotArticlesPanel.tsx src/components/home/sections/LatestArticlesPanel.tsx src/components/home/sections/RecentUpdatesPanel.tsx src/components/home/sections/AboutPanel.tsx src/components/home/sections/ValueStrip.tsx src/components/home/HomePage.tsx tests/homepage-structure.test.mjs
git commit -m "feat: add docusaurus homepage sections and interactions"
```

### Task 4: Port the Astro Homepage CSS and Add Docusaurus-Specific Overrides

**Files:**
- Create: `tests/homepage-style-contract.test.mjs`
- Create: `src/css/home.css`
- Modify: `src/css/custom.css`

- [ ] **Step 1: Write the failing style contract test**

Create `tests/homepage-style-contract.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

const cssDir = join(process.cwd(), 'build', 'assets', 'css');
const cssBundle = readdirSync(cssDir)
  .filter((file) => file.endsWith('.css'))
  .map((file) => readFileSync(join(cssDir, file), 'utf8'))
  .join('\n');

test('homepage css contract is present in the built bundle', () => {
  assert.match(cssBundle, /\.hero-card/);
  assert.match(cssBundle, /\.tech-strip/);
  assert.match(cssBundle, /\.content-grid/);
  assert.match(cssBundle, /\.home-search-dialog/);
  assert.match(cssBundle, /\.value-strip/);
});
```

- [ ] **Step 2: Run the style contract test to verify it fails**

Run: `npm run build && node --test tests/homepage-style-contract.test.mjs`

Expected: FAIL because the Astro homepage stylesheet has not been ported into the Docusaurus bundle yet.

- [ ] **Step 3: Copy the Astro homepage stylesheet into the Docusaurus CSS directory**

Create `src/css/home.css` by copying the full contents of `src/styles/home.css`.

Then append the Docusaurus-specific overrides below to the end of `src/css/home.css`:

```css
body.homepage-route .navbar,
body.homepage-route footer.footer {
  display: none;
}

body.homepage-route {
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.12), transparent 24rem),
    radial-gradient(circle at top right, rgba(14, 165, 233, 0.1), transparent 20rem),
    linear-gradient(180deg, #fbfdff 0%, #f4f8ff 100%);
}

html[data-theme='dark'] body.homepage-route {
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.18), transparent 24rem),
    radial-gradient(circle at top right, rgba(14, 165, 233, 0.14), transparent 20rem),
    linear-gradient(180deg, #020817 0%, #0f172a 100%);
}

html[data-theme='dark'] body.homepage-route .page-shell {
  color: #cbd5e1;
}

html[data-theme='dark'] body.homepage-route .panel,
html[data-theme='dark'] body.homepage-route .tech-strip,
html[data-theme='dark'] body.homepage-route .value-strip {
  background: rgba(15, 23, 42, 0.86);
  border-color: rgba(148, 163, 184, 0.14);
}
```

- [ ] **Step 4: Register the homepage stylesheet and add a minimal Docusaurus global CSS file**

Create `src/css/custom.css`:

```css
@import './home.css';

:root {
  --ifm-font-family-base: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  --ifm-heading-font-family: "Manrope", "Noto Sans SC", sans-serif;
}
```

Keep `src/pages/index.tsx` importing only component code so the stylesheet is loaded through Docusaurus `customCss`.

- [ ] **Step 5: Run the build and style contract test to verify CSS inclusion**

Run: `npm run build && node --test tests/homepage-style-contract.test.mjs`

Expected: PASS. The generated CSS bundle should now include the homepage selectors.

- [ ] **Step 6: Commit**

If Git metadata is available:

```bash
git add src/css/home.css src/css/custom.css tests/homepage-style-contract.test.mjs
git commit -m "style: port astro homepage css to docusaurus"
```

### Task 5: Remove Astro-Only Artifacts and Run Final Verification

**Files:**
- Delete: `astro.config.mjs`
- Delete: `src/pages/index.astro`
- Delete: `src/components/home/Icon.astro`
- Delete: `src/components/site/HomeSearch.astro`
- Delete: `src/components/site/ProfileAvatarLink.astro`
- Delete: `src/components/site/SiteBrand.astro`
- Delete: `src/components/site/SiteNav.astro`
- Delete: `src/components/site/ThemeToggle.astro`
- Delete: `src/components/starlight/GlobalHeader.astro`
- Delete: `src/components/starlight/SectionPagination.astro`
- Delete: `src/components/starlight/SectionSidebar.astro`
- Delete: `src/components/starlight/SectionSidebarList.astro`
- Delete: `src/components/starlight/SectionSidebarRestorePoint.astro`
- Delete: `src/components/starlight/sectionNavigation.ts`
- Delete: `src/styles/home.css`
- Delete: `src/styles/site-header.css`
- Delete: `src/content/config.ts`
- Delete: `src/env.d.ts`

- [ ] **Step 1: Delete the Astro-only runtime and duplicate homepage source files**

Remove the files listed above so the workspace no longer carries a second framework runtime for the same homepage.

- [ ] **Step 2: Run the full verification suite**

Run: `npm run build && node --test tests/*.test.mjs`

Expected: PASS.

- [ ] **Step 3: Start the Docusaurus dev server for manual verification**

Run: `npm run start -- --host 0.0.0.0 --port 4325`

Expected: Docusaurus starts on `http://localhost:4325/`.

- [ ] **Step 4: Perform manual browser checks**

Verify:

- `/` visually matches the Astro homepage section order and content
- search trigger opens and closes the front-end-only shell
- theme toggle switches color mode without layout breakage
- `/about/`, `/cloud-native/kubernetes/`, `/middleware/mysql/`, and `/worklog/ops-tools/` resolve
- mobile width does not collapse the homepage layout

- [ ] **Step 5: Commit**

If Git metadata is available:

```bash
git add -A
git commit -m "feat: migrate astro homepage to docusaurus"
```

## Self-Review

- Spec coverage: The plan covers Docusaurus bootstrap, homepage translation, static data, search shell, Docusaurus color mode, CSS parity, and final verification. It also adds the minimum docs-plugin wiring needed to keep homepage links alive without restyling docs pages.
- Placeholder scan: There are no `TODO` or `TBD` markers in the plan. The only conditional language is around Git commits because the current workspace snapshot is not an initialized Git working tree.
- Type consistency: The plan consistently uses `src/data/homepage.ts` as the source of homepage content, `src/components/home/*` for React components, and `tests/*.test.mjs` for build validation.
