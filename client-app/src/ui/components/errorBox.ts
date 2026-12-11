import { el } from '../dom';

export function createErrorBox(
  message: string,
  onRetry?: () => void
): HTMLElement {
  const box = el('div', 'error-box');
  box.appendChild(el('p', undefined, message));

  if (onRetry) {
    const button = el('button', 'btn btn-retry', 'Повторить');
    button.type = 'button';
    button.addEventListener('click', onRetry);
    box.appendChild(button);
  }

  return box;
}