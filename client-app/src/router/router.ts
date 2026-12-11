export type RouteHandler = (
    container: HTMLElement,
    params: Record<string, string>
  ) => void | Promise<void>;
  
  interface Route {
    pattern: RegExp;
    handler: RouteHandler;
  }
  
  const routes: Route[] = [];
  let root: HTMLElement | null = null;
  
  export function addRoute(pattern: RegExp, handler: RouteHandler): void {
    routes.push({ pattern, handler });
  }
  
  export function navigateTo(path: string): void {
    const normalized = path.startsWith('#')
      ? path
      : `#${path.startsWith('/') ? path : `/${path}`}`;
  
    window.location.hash = normalized;
  }
  
  function getPath(): string {
    const hash = window.location.hash.replace(/^#/, '');
    return hash || '/';
  }
  
  function matchRoute(path: string): {
    handler: RouteHandler;
    params: Record<string, string>;
  } | null {
    for (const route of routes) {
      const match = path.match(route.pattern);
  
      if (match) {
        return {
          handler: route.handler,
          params: { ...(match.groups ?? {}) },
        };
      }
    }
  
    return null;
  }
  
  async function handleRoute(): Promise<void> {
    if (!root) {
      return;
    }
  
    const path = getPath();
    const matched = matchRoute(path);
  
    root.innerHTML = '';
  
    if (!matched) {
      root.innerHTML =
        '<h1>404</h1><p>Страница не найдена.</p><p><a href="#/">На главную</a></p>';
      return;
    }
  
    await matched.handler(root, matched.params);
  }
  
  export function initRouter(container: HTMLElement): void {
    root = container;
  
    window.addEventListener('hashchange', () => {
      void handleRoute();
    });
  
    if (!window.location.hash) {
      window.location.hash = '#/';
    } else {
      void handleRoute();
    }
  }