import { createProduct, getProductById, updateProduct } from '../../api/products';
import { navigateTo } from '../../router/router';
import { createErrorBox } from '../components/errorBox';
import { createSpinner } from '../components/spinner';
import { el } from '../dom';
import type { Product } from '../../types/models';

export async function renderProductForm(
  container: HTMLElement,
  params: Record<string, string>
): Promise<void> {
  const id = params.id ? Number(params.id) : null;
  if (id !== null && !Number.isInteger(id)) {
    throw new Error('Некорректный id товара');
  }

  container.innerHTML = '';
  let product: Product | null = null;

  if (id !== null) {
    container.appendChild(createSpinner('Загрузка товара...'));
    try {
      product = await getProductById(id);
    } catch (err) {
      container.innerHTML = '';
      container.appendChild(
        createErrorBox(
          err instanceof Error ? err.message : 'Неизвестная ошибка',
          () => void renderProductForm(container, params)
        )
      );
      return;
    }
  }

  container.innerHTML = '';

  const page = el('div', 'page');
  page.appendChild(
    el('h1', undefined, id === null ? 'Создание товара' : 'Редактирование товара')
  );

  const form = el('form', 'form');

  const nameLabel = el('label', undefined, 'Название');
  const nameInput = el('input', 'input');
  nameInput.type = 'text';
  nameInput.required = true;
  nameInput.minLength = 3;
  nameInput.maxLength = 100;
  nameInput.value = product?.name ?? '';
  nameLabel.appendChild(nameInput);

  const priceLabel = el('label', undefined, 'Цена');
  const priceInput = el('input', 'input');
  priceInput.type = 'number';
  priceInput.step = '0.01';
  priceInput.min = '0.01';
  priceInput.max = '1000000';
  priceInput.required = true;
  priceInput.value = product ? String(product.price) : '';
  priceLabel.appendChild(priceInput);

  form.append(nameLabel, priceLabel);

  let fileInput: HTMLInputElement | null = null;
  if (id === null) {
    const fileLabel = el('label', undefined, 'Изображение (необязательно)');
    fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileLabel.appendChild(fileInput);
    form.appendChild(fileLabel);
  }

  const error = el('p', 'form-error');
  error.hidden = true;
  form.appendChild(error);

  const actions = el('div', 'actions');
  const submit = el('button', 'btn btn-primary', id === null ? 'Сохранить' : 'Обновить');
  submit.type = 'submit';

  const cancel = el('button', 'btn btn-secondary', 'Отмена');
  cancel.type = 'button';
  cancel.addEventListener('click', () => {
    navigateTo(id === null ? '/' : `/detail/${id}`);
  });

  actions.append(submit, cancel);
  form.appendChild(actions);

  page.appendChild(form);
  container.appendChild(page);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    submit.disabled = true;

    const payload = {
      name: nameInput.value.trim(),
      price: Number(priceInput.value),
    };

    try {
      if (id === null) {
        const file = fileInput?.files?.[0];
        const created = await createProduct(payload, file);
        navigateTo(`/detail/${created.id}`);
      } else {
        await updateProduct(id, payload);
        navigateTo(`/detail/${id}`);
      }
    } catch (err) {
      error.textContent =
        err instanceof Error ? err.message : 'Ошибка сохранения';
      error.hidden = false;
    } finally {
      submit.disabled = false;
    }
  });
}