import './style.css';
import { addRoute, initRouter, navigateTo } from './router/router';
import { isAuthenticated } from './api/auth';
import { renderLogin } from './ui/pages/login';
import { renderProductList } from './ui/pages/productList';
import { renderProductDetail } from './ui/pages/productDetail';
import { renderProductForm } from './ui/pages/productForm';
import { renderNotFound } from './ui/pages/notFound';
import { safeRender } from './ui/renderer';
import { createNavbar } from './ui/components/navbar';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Не найден элемент #app');

app.innerHTML = '<div id="navbar"></div><main id="page"></main>';

const navRoot = document.querySelector<HTMLDivElement>('#navbar');
const pageRoot = document.querySelector<HTMLElement>('#page');
if (!navRoot || !pageRoot) throw new Error('Не найдены контейнеры navbar/page');

function renderNav(): void {
  if (navRoot) {
    navRoot.innerHTML = '';
    navRoot.appendChild(createNavbar());
  }
}

function requireAuth(
  handler: (container: HTMLElement, params: Record<string, string>) => void | Promise<void>
) {
  return async (container: HTMLElement, params: Record<string, string>): Promise<void> => {
    if (!isAuthenticated()) {
      navigateTo('/login');
      return;
    }
    await handler(container, params);
  };
}

addRoute(/^\/$/, requireAuth(safeRender(renderProductList)));
addRoute(/^\/detail\/(?<id>\d+)$/, requireAuth(safeRender(renderProductDetail)));
addRoute(/^\/create$/, requireAuth(safeRender(renderProductForm)));
addRoute(/^\/edit\/(?<id>\d+)$/, requireAuth(safeRender(renderProductForm)));
addRoute(/^\/login$/, safeRender(renderLogin));
addRoute(/^.*$/, safeRender(renderNotFound));

window.addEventListener('hashchange', renderNav);
renderNav();
initRouter(pageRoot);