import {HtmlClassNameProvider} from '@docusaurus/theme-common';
import {heroStats, hotArticles, latestArticles, techItems, updates, values} from '../../data/homepage';
import HomeHeader from './HomeHeader';
import HomeSearchDialog from './HomeSearchDialog';
import HomeThemeToggle from './HomeThemeToggle';
import HeroSection from './sections/HeroSection';
import HotArticlesPanel from './sections/HotArticlesPanel';
import LatestArticlesPanel from './sections/LatestArticlesPanel';
import RecentUpdatesPanel from './sections/RecentUpdatesPanel';
import TechStrip from './sections/TechStrip';
import ValueStrip from './sections/ValueStrip';

export default function HomePage(): JSX.Element {
  return (
    <HtmlClassNameProvider className="homepage-route">
      <div className="home-page">
        <div className="page-shell">
          <HomeHeader searchTrigger={<HomeSearchDialog />} themeToggle={<HomeThemeToggle />} />
          <main>
            <HeroSection heroStats={heroStats} />
            <TechStrip techItems={techItems} />
            <section className="content-grid">
              <HotArticlesPanel items={hotArticles} />
              <LatestArticlesPanel items={latestArticles} />
              <RecentUpdatesPanel items={updates} />
            </section>
            <ValueStrip items={values} />
          </main>
        </div>
      </div>
    </HtmlClassNameProvider>
  );
}
