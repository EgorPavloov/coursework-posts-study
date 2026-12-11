import { deletePost, getPostById } from '../../api/posts';
import { navigateTo } from '../../router/router';
import { createErrorBox } from '../components/errorBox';
import { createSpinner } from '../components/spinner';
import { el } from '../dom';

export async function renderPostDetail(
  container: HTMLElement,
  params: Record<string, string>
): Promise<void> {
  const id = Number(params.id);

  if (!Number.isInteger(id)) {
    throw new Error('Некорректный id поста');
  }

  container.innerHTML = '';
  container.appendChild(createSpinner('Загрузка поста...'));

  try {
    const post = await getPostById(id);
    container.innerHTML = '';

    const page = el('div', 'page');
    page.appendChild(el('h1', undefined, post.title));
    page.appendChild(el('p', 'post-body', post.body));
    page.appendChild(el('p', 'meta', `ID: ${post.id}`));

    const actions = el('div', 'actions');

    const backButton = el('button', 'btn btn-secondary', 'Назад');
    backButton.type = 'button';
    backButton.addEventListener('click', () => navigateTo('/'));

    const editButton = el('button', 'btn btn-primary', 'Редактировать');
    editButton.type = 'button';
    editButton.addEventListener('click', () => {
      navigateTo(`/edit/${post.id}`);
    });

    const deleteButton = el('button', 'btn btn-danger', 'Удалить');
    deleteButton.type = 'button';
    deleteButton.addEventListener('click', async () => {
      if (!confirm(`Удалить пост "${post.title}"?`)) {
        return;
      }

      try {
        await deletePost(post.id);
        navigateTo('/');
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Ошибка удаления');
      }
    });

    actions.append(backButton, editButton, deleteButton);
    page.appendChild(actions);
    container.appendChild(page);
  } catch (err) {
    container.innerHTML = '';
    container.appendChild(
      createErrorBox(
        err instanceof Error ? err.message : 'Неизвестная ошибка',
        () => {
          void renderPostDetail(container, params);
        }
      )
    );
  }
}