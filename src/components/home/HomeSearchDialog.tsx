import {useEffect, useMemo, useState} from 'react';
import {createPortal} from 'react-dom';
import Icon from './Icon';

export default function HomeSearchDialog(): JSX.Element {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isApple = useMemo(
    () => typeof navigator !== 'undefined' && /(Mac|iPhone|iPod|iPad)/i.test(navigator.platform),
    [],
  );

  useEffect(() => {
    setMounted(true);
  }, []);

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

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const dialog = open ? (
    <div className="home-search-dialog" role="dialog" aria-modal="true" aria-label="本地搜索" onMouseDown={() => setOpen(false)}>
      <div className="home-search-panel" onMouseDown={(event) => event.stopPropagation()}>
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
  ) : null;

  return (
    <>
      <button className="search-trigger" type="button" data-home-search-open onClick={() => setOpen(true)}>
        <span className="search-copy">
          <Icon name="search" />
          <span>搜索文档、文章...</span>
        </span>
        <span className="shortcut-chip">{isApple ? '⌘K' : 'Ctrl K'}</span>
      </button>

      {mounted && dialog ? createPortal(dialog, document.body) : null}
    </>
  );
}
