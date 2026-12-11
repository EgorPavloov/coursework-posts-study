import { el } from '../dom';

export function createEmptyState(message: string): HTMLElement {
  const box = el('div', 'empty-state');
  box.appendChild(el('p', undefined, message));
  return box;
}