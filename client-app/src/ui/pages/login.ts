import { login } from '../../api/auth';
import { navigateTo } from '../../router/router';
import { el } from '../dom';

export function renderLogin(container: HTMLElement): void {
  container.innerHTML = '';

  const wrapper = el('section', 'auth-page');
  const title = el('h1', undefined, 'Вход');
  const form = el('form', 'form');

  const usernameLabel = el('label', undefined, 'Логин');
  const usernameInput = el('input', 'input');
  usernameInput.type = 'text';
  usernameInput.name = 'username';
  usernameInput.required = true;
  usernameInput.autocomplete = 'username';
  usernameLabel.appendChild(usernameInput);

  const passwordLabel = el('label', undefined, 'Пароль');
  const passwordInput = el('input', 'input');
  passwordInput.type = 'password';
  passwordInput.name = 'password';
  passwordInput.required = true;
  passwordInput.autocomplete = 'current-password';
  passwordLabel.appendChild(passwordInput);

  const error = el('p', 'form-error');
  error.hidden = true;

  const submit = el('button', 'btn btn-primary', 'Войти');
  submit.type = 'submit';

  form.append(usernameLabel, passwordLabel, error, submit);

  const hint = el('p', 'hint', 'Тестовый вход: admin / admin123');
  wrapper.append(title, form, hint);
  container.appendChild(wrapper);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Вход...';

    try {
      await login(usernameInput.value.trim(), passwordInput.value);
      navigateTo('/');
    } catch (err) {
      error.textContent =
        err instanceof Error ? err.message : 'Ошибка входа';
      error.hidden = false;
    } finally {
      submit.disabled = false;
      submit.textContent = 'Войти';
    }
  });
}