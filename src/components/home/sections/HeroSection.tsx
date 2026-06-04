import Link from '@docusaurus/Link';
import Icon from '../Icon';

type HeroStat = {
  icon: string;
  value: string;
  label: string;
};

type HeroSectionProps = {
  heroStats: readonly HeroStat[];
};

export default function HeroSection({heroStats}: HeroSectionProps): JSX.Element {
  return (
    <section className="hero-card float-in delay-1">
      <div className="hero-copy-block">
        <h1 className="hero-title">
          专注<em>云原生</em>技术分享与实践
        </h1>
        <p className="hero-description">
          记录技术成长，分享实践经验，沉淀高质量内容
          <br />
          与大家一起探索云原生世界的无限可能。
        </p>

        <div className="hero-actions">
          <Link className="button-link primary" to="/cloud-native/">
            开始阅读
            <Icon name="arrowRight" />
          </Link>
          <Link className="button-link secondary" to="/about/">
            关于我
          </Link>
        </div>

        <div className="hero-stats">
          {heroStats.map((stat) => (
            <div key={stat.label} className="hero-stat">
              <span className="hero-stat-icon">
                <Icon name={stat.icon} />
              </span>
              <div>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="hero-scene" aria-hidden="true">
        <svg className="wireframe" viewBox="0 0 720 340" preserveAspectRatio="none">
          <path d="M358 152L126 106" />
          <path d="M358 152L213 146" />
          <path d="M358 152L601 104" />
          <path d="M358 152L544 164" />
          <path d="M358 152L150 268" />
          <path d="M358 152L575 282" />
          <circle cx="126" cy="106" r="4" />
          <circle cx="213" cy="146" r="4" />
          <circle cx="601" cy="104" r="4" />
          <circle cx="544" cy="164" r="4" />
          <circle cx="150" cy="268" r="4" />
          <circle cx="575" cy="282" r="4" />
          <circle cx="358" cy="152" r="5" />
        </svg>

        <div className="scene-node node-a">
          <span />
        </div>
        <div className="scene-node node-b">
          <span />
        </div>
        <div className="scene-node node-c">
          <span />
        </div>
        <div className="scene-node node-d">
          <span />
        </div>
        <div className="scene-node node-e">
          <span />
        </div>
        <div className="scene-node node-f">
          <span />
        </div>

        <div className="hero-core">
          <div className="hero-core-glow" />
          <div className="hero-core-badge">
            <Icon name="kube" />
          </div>
          <div className="hero-core-platform">
            <div className="hero-core-layer layer-top" />
            <div className="hero-core-layer layer-middle" />
            <div className="hero-core-layer layer-bottom" />
            <div className="hero-core-floor" />
          </div>
        </div>
      </div>
    </section>
  );
}
