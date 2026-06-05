import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import {type ReactNode} from 'react';
import {siteNavItems} from '../../data/homepage';
import Icon from './Icon';

type HomeHeaderProps = {
  searchTrigger?: ReactNode;
  themeToggle?: ReactNode;
};

const normalizePath = (path: string) => (path === '/' ? '/' : path.endsWith('/') ? path : `${path}/`);

export default function HomeHeader({searchTrigger = null, themeToggle = null}: HomeHeaderProps): JSX.Element {
  const location = useLocation();
  const currentPath = normalizePath(location.pathname);

  return (
    <header className="site-header float-in">
      <Link className="brand" to="/">
        <span className="brand-mark">
          <img src="/img/cloudops-logo.svg" width="48" height="48" alt="" aria-hidden="true" />
        </span>
        <span className="brand-copy">
          <strong>CloudOps Hub</strong>
          <span>云原生技术文档与实践</span>
        </span>
      </Link>

      <nav className="site-nav" aria-label="主导航">
        {siteNavItems.map((item) => {
          const href = normalizePath(item.href);
          const matchPrefix = normalizePath(item.matchPrefix ?? item.href);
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
        {searchTrigger || themeToggle ? <span className="header-divider" aria-hidden="true" /> : null}
        {themeToggle}
        <Link className="avatar-button" to="/about/" aria-label="关于我">
          <img className="avatar-image" src="/img/about-avatar.svg" width="46" height="46" alt="" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
