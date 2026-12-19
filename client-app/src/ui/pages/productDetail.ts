import { deleteProduct, getProductById } from '../../api/products';
import { navigateTo } from '../../router/router';
import { createErrorBox } from '../components/errorBox';
import { createSpinner } from '../components/spinner';
import { el } from '../dom';

export async function renderProductDetail(
  container: HTMLElement,
  params: Record<string, string>
): Promise<void> {
  const id = Number(params.id);
  if (!Number.isInteger(id)) throw new Error('Некорректный id товара');

  container.innerHTML = '';
  container.appendChild(createSpinner('Загрузка товара...'));

  try {
    const product = await getProductById(id);
    container.innerHTML = '';

    const page = el('div', 'page');

    if (product.imagePath) {
      const img = document.createElement('img');
      img.src = product.imagePath;
      img.alt = product.name;
      img.className = 'product-image-large';
      page.appendChild(img);
    }

    page.appendChild(el('h1', undefined, product.name));
    page.appendChild(el('p', 'product-price', `${product.price.toFixed(2)} ₽`));
    page.appendChild(el('p', 'meta', `ID: ${product.id}`));

    const actions = el('div', 'actions');
    const backBtn = el('button', 'btn btn-secondary', 'Назад');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => navigateTo('/'));

    const editBtn = el('button', 'btn btn-primary', 'Редактировать');
    editBtn.type = 'button';
    editBtn.addEventListener('click', () => navigateTo(`/edit/${product.id}`));

    const delBtn = el('button', 'btn btn-danger', 'Удалить');
    delBtn.type = 'button';
    delBtn.addEventListener('click', async () => {
      if (!confirm(`Удалить товар "${product.name}"?`)) return;
      try {
        await deleteProduct(product.id);
        navigateTo('/');
      } catch (err) {
        alert(err instanceof Error ? err.message : 'Ошибка удаления');
      }
    });

    actions.append(backBtn, editBtn, delBtn);
    page.appendChild(actions);
    container.appendChild(page);
  } catch (err) {
    container.innerHTML = '';
    container.appendChild(
      createErrorBox(
        err instanceof Error ? err.message : 'Неизвестная ошибка',
        () => void renderProductDetail(container, params)
      )
    );
  }
}