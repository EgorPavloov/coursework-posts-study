import { createPost, getPostById, updatePost } from '../../api/posts';
import { navigateTo } from '../../router/router';
import { createErrorBox } from '../components/errorBox';
import { createSpinner } from '../components/spinner';
import { el } from '../dom';
import type { Post } from '../../types/models';

export async function renderPostForm(
  container: HTMLElement,
  params: Record<string, string>
): Promise<void> {
  const id = params.id ? Number(params.id) : null;

  if (id !== null && !Number.isInteger(id)) {
    throw new Error('Некорректный id поста');
  }

  container.innerHTML = '';
  let post: Post | null = null;

  if (id !== null) {
    container.appendChild(createSpinner('Загрузка поста...'));

    try {
      post = await getPostById(id);
    } catch (err) {
      container.innerHTML = '';
      container.appendChild(
        createErrorBox(
          err instanceof Error ? err.message : 'Неизвестная ошибка',
          () => {
            void renderPostForm(container, params);
          }
        )
      );
      return;
    }
  }

  container.innerHTML = '';

  const page = el('div', 'page');
  page.appendChild(
    el('h1', undefined, id === null ? 'Создание поста' : 'Редактирование поста')
  );

  const form = el('form', 'form');

  const titleLabel = el('label', undefined, 'Заголовок');
  const titleInput = el('input', 'input');
  titleInput.type = 'text';
  titleInput.required = true;
  titleInput.value = post?.title ?? '';
  titleLabel.appendChild(titleInput);

  const bodyLabel = el('label', undefined, 'Текст');
  const bodyInput = el('textarea', 'input textarea');
  bodyInput.required = true;
  bodyInput.rows = 8;
  bodyInput.value = post?.body ?? '';
  bodyLabel.appendChild(bodyInput);

  const error = el('p', 'form-error');
  error.hidden = true;

  const actions = el('div', 'actions');
  const submit = el(
    'button',
    'btn btn-primary',
    id === null ? 'Сохранить' : 'Обновить'
  );
  submit.type = 'submit';

  const cancel = el('button', 'btn btn-secondary', 'Отмена');
  cancel.type = 'button';
  cancel.addEventListener('click', () => {
    navigateTo(id === null ? '/' : `/detail/${id}`);
  });

  actions.append(submit, cancel);
  form.append(titleLabel, bodyLabel, error, actions);
  page.appendChild(form);
  container.appendChild(page);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    submit.disabled = true;

    const payload = {
      title: titleInput.value.trim(),
      body: bodyInput.value.trim(),
    };

    try {
      const saved =
        id === null
          ? await createPost(payload)
          : await updatePost(id, payload);

      navigateTo(`/detail/${saved.id}`);
    } catch (err) {
      error.textContent =
        err instanceof Error ? err.message : 'Ошибка сохранения';
      error.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });
}