'use client';

import { useEffect } from 'react';

const NAVIGATING_CLASS = 'is-navigating';

export function NavigationTransitions() {
  useEffect(() => {
    let clearTransition: number | undefined;

    const handleLinkClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.target || link.hasAttribute('download')) return;

      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) return;

      const destination = new URL(href, window.location.href);
      if (destination.origin !== window.location.origin) return;

      document.documentElement.classList.add(NAVIGATING_CLASS);
      window.clearTimeout(clearTransition);
      clearTransition = window.setTimeout(() => {
        document.documentElement.classList.remove(NAVIGATING_CLASS);
      }, 500);
    };

    document.addEventListener('click', handleLinkClick, true);
    return () => {
      document.removeEventListener('click', handleLinkClick, true);
      window.clearTimeout(clearTransition);
      document.documentElement.classList.remove(NAVIGATING_CLASS);
    };
  }, []);

  return null;
}
