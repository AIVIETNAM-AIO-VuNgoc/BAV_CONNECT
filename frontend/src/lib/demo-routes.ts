const paths: Record<string, string> = {
  home: '/',
  marketplace: '/marketplace',
  exchange: '/exchange',
  favorites: '/favorites',
  community: '/community',
  matches: '/matches',
  messages: '/messages',
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  admin: '/admin',
  notifications: '/notifications',
};

export function demoPath(route: string) {
  if (Object.hasOwn(paths, route)) return paths[route];
  const [, productId] = /^product\/([^/]+)$/.exec(route) ?? [];
  return productId ? `/marketplace/${encodeURIComponent(productId)}` : null;
}

export function demoRoute(pathname: string) {
  const path = pathname.replace(/\/$/, '') || '/';
  const [, productId] = /^\/marketplace\/([^/]+)$/.exec(path) ?? [];
  if (productId) {
    try {
      return `product/${decodeURIComponent(productId)}`;
    } catch {
      return 'unknown';
    }
  }
  if (path === '/register') return 'login';
  if (path === '/profile') return 'dashboard';
  return Object.entries(paths).find(([, value]) => value === path)?.[0] ?? 'unknown';
}
