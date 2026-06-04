import Link from '@docusaurus/Link';
import Icon from '../Icon';

type TechItem = {
  label: string;
  href: string;
  icon: string;
};

type TechStripProps = {
  techItems: readonly TechItem[];
};

export default function TechStrip({techItems}: TechStripProps): JSX.Element {
  return (
    <section className="tech-strip float-in delay-2" id="tech-stack" aria-label="技术栈">
      {techItems.map((item) => (
        <Link key={item.href} className="tech-item" to={item.href}>
          <img src={item.icon} width="44" height="44" loading="lazy" alt={`${item.label} 标志`} />
          <span>{item.label}</span>
        </Link>
      ))}
      <Link className="tech-more" to="/cloud-native/" aria-label="查看更多技术分类">
        <Icon name="grid" />
        <span>更多</span>
      </Link>
    </section>
  );
}
