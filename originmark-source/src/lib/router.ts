import { useEffect, useState } from 'react';

export interface RouteState {
  path: string;
  query: URLSearchParams;
  raw: string;
}

function parse(hash: string): RouteState {
  const cleaned = hash.replace(/^#/, '');
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const path = pathPart || '/';
  return {
    path: path === '' ? '/' : path,
    query: new URLSearchParams(queryPart),
    raw: hash,
  };
}

export function useRoute(): RouteState {
  const [route, setRoute] = useState<RouteState>(() => parse(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', onChange);
    if (!window.location.hash) window.location.hash = '#/';
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

export function navigate(to: string): void {
  const target = to.startsWith('#') ? to : `#${to.startsWith('/') ? to : `/${to}`}`;
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = target;
}

export function scrollTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
