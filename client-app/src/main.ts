import './style.css';
import { addRoute, initRouter, navigateTo } from './router/router';
import { isAuthenticated } from './api/auth';
import { renderLogin } from './ui/pages/login';
import { renderPostList } from './ui/pages/postList';
import { renderPostDetail } from './ui/pages/postDetail';
import { renderPostForm } from './ui/pages/postForm';
import { renderNotFound } from './ui/pages/notFound';
import { safeRender } from './ui/renderer';
import { createNavbar } from './ui/components/navbar';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Не найден элемент #app');
}

app.innerHTML = '<div id="navbar"></div><main id="page"></main>';

const navRoot = document.querySelector<HTMLDivElement>('#navbar');
const pageRoot = document.querySelector<HTMLElement>('#page');

if (!navRoot || !pageRoot) {
  throw new Error('Не найдены контейнеры navbar/page');
}

function renderNav(): void {
    if (navRoot) {
      navRoot.innerHTML = '';
      navRoot.appendChild(createNavbar());
    }
  }

function requireAuth(
  handler: (
    container: HTMLElement,
    params: Record<string, string>
  ) => void | Promise<void>
) {
  return async (
    container: HTMLElement,
    params: Record<string, string>
  ): Promise<void> => {
    if (!isAuthenticated()) {
      navigateTo('/login');
      return;
    }

    await handler(container, params);
  };
}

addRoute(/^\/$/, requireAuth(safeRender(renderPostList)));
addRoute(
  /^\/detail\/(?<id>\d+)$/,
  requireAuth(safeRender(renderPostDetail))
);
addRoute(/^\/create$/, requireAuth(safeRender(renderPostForm)));
addRoute(
  /^\/edit\/(?<id>\d+)$/,
  requireAuth(safeRender(renderPostForm))
);
addRoute(/^\/login$/, safeRender(renderLogin));
addRoute(/^.*$/, safeRender(renderNotFound));

window.addEventListener('hashchange', renderNav);
renderNav();
initRouter(pageRoot);