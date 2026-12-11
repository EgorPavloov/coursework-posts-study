import { el } from '../dom';

export function createSpinner(label = 'Загрузка...'): HTMLElement {
  const wrapper = el('div', 'spinner-wrapper');
  const spinner = el('div', 'spinner');
  const text = el('p', undefined, label);

  wrapper.append(spinner, text);
  return wrapper;
}