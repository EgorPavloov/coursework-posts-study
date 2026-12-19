import { isAuthenticated, logout } from '../../api/auth';
import { navigateTo } from '../../router/router';
import { el } from '../dom';

export function createNavbar(): HTMLElement {
  const nav = el('nav', 'navbar');
  const brand = el('a', 'navbar-brand', 'Панель управления');
  brand.href = '#/';
  nav.appendChild(brand);

  const links = el('div', 'navbar-links');

  if (isAuthenticated()) {
    const list = el('a', undefined, 'Товары');
    list.href = '#/';
    links.appendChild(list);

    const create = el('a', undefined, 'Создать товар');
    create.href = '#/create';
    links.appendChild(create);

    const logoutButton = el('button', 'btn btn-secondary', 'Выйти');
    logoutButton.type = 'button';
    logoutButton.addEventListener('click', async () => {
      await logout();
      navigateTo('/login');
    });
    links.appendChild(logoutButton);
  } else {
    const loginLink = el('a', undefined, 'Войти');
    loginLink.href = '#/login';
    links.appendChild(loginLink);
  }

  nav.appendChild(links);
  return nav;
}