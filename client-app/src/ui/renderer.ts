import { createErrorBox } from './components/errorBox';

export type PageRenderer = (
  container: HTMLElement,
  params: Record<string, string>
) => Promise<void> | void;

export function safeRender(renderer: PageRenderer): PageRenderer {
  return async (container, params) => {
    try {
      await renderer(container, params);
    } catch (err) {
      container.innerHTML = '';
      const message =
        err instanceof Error ? err.message : 'Неизвестная ошибка';

      const retry = () => {
        void safeRender(renderer)(container, params);
      };

      container.appendChild(createErrorBox(message, retry));
    }
  };
}