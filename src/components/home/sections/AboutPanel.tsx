import Icon from '../Icon';

type SocialLink = {
  label: string;
  icon: string;
  href: string;
};

type AboutPanelProps = {
  links: readonly SocialLink[];
};

export default function AboutPanel({links}: AboutPanelProps): JSX.Element {
  return (
    <section className="panel about-panel float-in delay-3" id="about-site">
      <div className="panel-header">
        <span className="header-accent user">
          <Icon name="user" size={16} />
        </span>
        <h2>关于本站</h2>
      </div>

      <p>
        记录工作与学习中的技术点滴，分享云原生、数据库、
        <br />
        中间件、DevOps 等领域的实践经验与解决方案。
      </p>

      <div className="social-links">
        {links.map((item) => (
          <a key={item.label} className="social-link" href={item.href} aria-label={item.label}>
            <Icon name={item.icon} size={18} />
          </a>
        ))}
      </div>
    </section>
  );
}
