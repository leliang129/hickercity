import Link from '@docusaurus/Link';
import Icon from '../Icon';

type LatestArticle = {
  title: string;
  excerpt: string;
  tags: readonly {label: string; className: string}[];
  date: string;
  views: string;
  thumbClass: string;
  href: string;
};

type LatestArticlesPanelProps = {
  items: readonly LatestArticle[];
};

export default function LatestArticlesPanel({items}: LatestArticlesPanelProps): JSX.Element {
  return (
    <section className="panel float-in delay-2" id="latest-articles">
      <div className="panel-header">
        <span className="header-accent book">
          <Icon name="book" size={16} />
        </span>
        <h2>最新文章</h2>
      </div>

      <div className="latest-list">
        {items.map((article) => (
          <Link key={article.title} className="latest-item" to={article.href}>
            <div className={`thumb ${article.thumbClass}`} />
            <div className="latest-copy">
              <h3>{article.title}</h3>
              <p>{article.excerpt}</p>
              <div className="latest-tags">
                {article.tags.map((tag) => (
                  <span key={`${article.title}-${tag.label}`} className={`tag-pill ${tag.className}`}>
                    {tag.label}
                  </span>
                ))}
              </div>
              <div className="latest-meta">
                <span>You</span>
                <span className="dot" />
                <span>{article.date}</span>
                <span className="dot" />
                <span className="metric-inline">
                  <Icon name="eye" size={14} />
                  {article.views}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <Link className="panel-footer-link centered" to="/middleware/">
        查看全部文章
        <Icon name="arrowRight" size={16} />
      </Link>
    </section>
  );
}
