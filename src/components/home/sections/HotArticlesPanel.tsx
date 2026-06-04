import Link from '@docusaurus/Link';
import Icon from '../Icon';

type HotArticle = {
  rank: number;
  title: string;
  href: string;
  tag: string;
  tagClass: string;
  views: string;
};

type HotArticlesPanelProps = {
  items: readonly HotArticle[];
};

export default function HotArticlesPanel({items}: HotArticlesPanelProps): JSX.Element {
  return (
    <article className="panel float-in delay-1">
      <div className="panel-header">
        <span className="header-accent flame">
          <Icon name="flame" size={16} />
        </span>
        <h2>热门文章</h2>
      </div>

      <div className="hot-list">
        {items.map((article) => (
          <Link key={article.title} className="hot-item" to={article.href}>
            <span className="hot-rank">{article.rank}</span>
            <div className="hot-meta">
              <span className="hot-title">{article.title}</span>
              <span className={`tag-pill ${article.tagClass}`}>{article.tag}</span>
            </div>
            <span className="metric-inline">
              <Icon name="eye" size={14} />
              {article.views}
            </span>
          </Link>
        ))}
      </div>

      <Link className="panel-footer-link centered" to="/cloud-native/">
        查看全部热门文章
        <Icon name="arrowRight" size={16} />
      </Link>
    </article>
  );
}
