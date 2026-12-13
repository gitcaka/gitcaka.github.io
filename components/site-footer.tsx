'use client';
import { ArrowUp } from 'lucide-react';
import { useSite } from './site-context';

export function SiteFooter() {
  const { language } = useSite();
  return (
    <footer className="journal-footer">
      <div className="story-width">
        <small>© {new Date().getFullYear()} Wukang Cao</small>
        <button
          onClick={() => {
            if (location.hash)
              history.replaceState(
                history.state,
                '',
                location.pathname + location.search,
              );
            window.scrollTo({ top: 0 });
            document
              .querySelector<HTMLAnchorElement>('.sign')
              ?.focus({ preventScroll: true });
          }}
        >
          {language === 'zh' ? '回到顶部' : 'Back to top'} <ArrowUp size={17} />
        </button>
      </div>
    </footer>
  );
}
