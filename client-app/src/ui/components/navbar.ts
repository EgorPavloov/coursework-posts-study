import { getCurrentUser, isAuthenticated, logout } from '../../api/auth';
import { navigateTo } from '../../router/router';
import { el } from '../dom';

export function createNavbar(): HTMLElement {
  const nav = el('nav', 'navbar');
  const brand = el('a', 'navbar-brand', 'Блог');
  brand.href = '#/';
  nav.appendChild(brand);

  const links = el('div', 'navbar-links');

  if (isAuthenticated()) {
    const list = el('a', undefined, 'Посты');
    list.href = '#/';
    links.appendChild(list);

    const create = el('a', undefined, 'Создать');
    create.href = '#/create';
    links.appendChild(create);

    const user = getCurrentUser();

    if (user) {
      links.appendChild(el('span', 'navbar-user', user.name));
    }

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