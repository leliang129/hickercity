import Link from '@docusaurus/Link';
import Icon from '../Icon';

type UpdateItem = {
  title: string;
  href: string;
  date: string;
};

type RecentUpdatesPanelProps = {
  items: readonly UpdateItem[];
};

export default function RecentUpdatesPanel({items}: RecentUpdatesPanelProps): JSX.Element {
  return (
    <section className="panel float-in delay-2" id="recent-updates">
      <div className="panel-header">
        <span className="header-accent clock">
          <Icon name="clock" size={16} />
        </span>
        <h2>最近更新</h2>
      </div>

      <div className="updates-list">
        {items.map((item) => (
          <Link key={item.title} className="update-item" to={item.href}>
            <strong>{item.title}</strong>
            <time dateTime={item.date}>{item.date}</time>
          </Link>
        ))}
      </div>

      <Link className="panel-footer-link centered" to="/worklog/incident-records/2025-06-01-k8s-crashloop">
        查看全部更新
        <Icon name="arrowRight" size={16} />
      </Link>
    </section>
  );
}
