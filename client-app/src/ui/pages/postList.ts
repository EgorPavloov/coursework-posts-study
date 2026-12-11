import { deletePost, getAllPosts } from '../../api/posts';
import { navigateTo } from '../../router/router';
import { createEmptyState } from '../components/emptyState';
import { createErrorBox } from '../components/errorBox';
import { createSpinner } from '../components/spinner';
import { el } from '../dom';
import type { Post } from '../../types/models';

export async function renderPostList(container: HTMLElement): Promise<void> {
  container.innerHTML = '';
  container.appendChild(createSpinner('Загрузка постов...'));

  try {
    const posts = await getAllPosts();
    container.innerHTML = '';

    if (posts.length === 0) {
      const page = el('div', 'page');
      page.appendChild(el('h1', undefined, 'Посты'));
      page.appendChild(createEmptyState('Нет постов. Создайте первый!'));

      const createButton = el('button', 'btn btn-primary', 'Создать пост');
      createButton.type = 'button';
      createButton.addEventListener('click', () => navigateTo('/create'));
      page.appendChild(createButton);

      container.appendChild(page);
      return;
    }

    const page = el('div', 'page');
    const header = el('div', 'page-header');
    header.appendChild(el('h1', undefined, 'Посты'));

    const createButton = el('button', 'btn btn-primary', 'Создать пост');
    createButton.type = 'button';
    createButton.addEventListener('click', () => navigateTo('/create'));
    header.appendChild(createButton);

    const list = el('div', 'post-list');

    posts.forEach((post) => {
      list.appendChild(
        createPostCard(post, () => {
          void renderPostList(container);
        })
      );
    });

    page.append(header, list);
    container.appendChild(page);
  } catch (err) {
    container.innerHTML = '';
    container.appendChild(
      createErrorBox(
        err instanceof Error ? err.message : 'Неизвестная ошибка',
        () => {
          void renderPostList(container);
        }
      )
    );
  }
}

function createPostCard(post: Post, onDeleted: () => void): HTMLElement {
  const card = el('article', 'post-card');
  card.appendChild(el('h3', undefined, post.title));

  const preview =
    post.body.length > 100 ? `${post.body.slice(0, 100)}...` : post.body;
  card.appendChild(el('p', undefined, preview));

  const actions = el('div', 'post-card-actions');

  const viewButton = el('button', 'btn btn-secondary', 'Подробнее');
  viewButton.type = 'button';
  viewButton.addEventListener('click', () => {
    navigateTo(`/detail/${post.id}`);
  });

  const editButton = el('button', 'btn btn-secondary', 'Редактировать');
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

    deleteButton.disabled = true;

    try {
      await deletePost(post.id);
      onDeleted();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка удаления');
      deleteButton.disabled = false;
    }
  });

  actions.append(viewButton, editButton, deleteButton);
  card.appendChild(actions);

  return card;
}