import { el } from '../dom';

export function renderNotFound(container: HTMLElement): void {
  container.innerHTML = '';

  const page = el('div', 'page');
  page.appendChild(el('h1', undefined, '404'));
  page.appendChild(el('p', undefined, 'Страница не найдена.'));

  const link = el('a', 'btn btn-primary', 'На главную');
  link.href = '#/';
  page.appendChild(link);

  container.appendChild(page);
}