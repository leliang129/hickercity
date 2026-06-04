import Icon from '../Icon';

type ValueItem = {
  icon: string;
  iconClass: string;
  title: string;
  copy: string;
};

type ValueStripProps = {
  items: readonly ValueItem[];
};

export default function ValueStrip({items}: ValueStripProps): JSX.Element {
  return (
    <section className="value-strip float-in delay-3" aria-label="站点价值">
      {items.map((item) => (
        <div key={item.title} className="value-item">
          <span className={`value-icon ${item.iconClass}`}>
            <Icon name={item.icon} size={20} />
          </span>
          <div className="value-copy">
            <strong>{item.title}</strong>
            <span>{item.copy}</span>
          </div>
        </div>
      ))}
    </section>
  );
}
