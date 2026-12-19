import { deleteProduct, getProducts, type GetProductsParams } from '../../api/products';
import { navigateTo } from '../../router/router';
import { createEmptyState } from '../components/emptyState';
import { createErrorBox } from '../components/errorBox';
import { createSpinner } from '../components/spinner';
import { el } from '../dom';
import type { Product } from '../../types/models';

const state = {
  page: 1,
  pageSize: 5,
  search: '',
  minPrice: '',
  maxPrice: '',
  sortBy: '',
};

export async function renderProductList(container: HTMLElement): Promise<void> {
  container.innerHTML = '';
  container.appendChild(createSpinner('Загрузка товаров...'));

  try {
    const params: GetProductsParams = {
      page: state.page,
      pageSize: state.pageSize,
    };
    if (state.search) params.search = state.search;
    if (state.minPrice) params.minPrice = Number(state.minPrice);
    if (state.maxPrice) params.maxPrice = Number(state.maxPrice);
    if (state.sortBy) params.sortBy = state.sortBy;

    const result = await getProducts(params);
    container.innerHTML = '';

    const page = el('div', 'page');
    const header = el('div', 'page-header');
    header.appendChild(el('h1', undefined, 'Товары'));

    const createButton = el('button', 'btn btn-primary', 'Создать товар');
    createButton.type = 'button';
    createButton.addEventListener('click', () => navigateTo('/create'));
    header.appendChild(createButton);

    page.appendChild(header);
    page.appendChild(createFilters(container));

    if (result.items.length === 0) {
      page.appendChild(
        createEmptyState('Товары не найдены. Измените фильтры или создайте новый.')
      );
    } else {
      const list = el('div', 'product-list');
      result.items.forEach((product) => {
        list.appendChild(createProductCard(product, () => void renderProductList(container)));
      });
      page.appendChild(list);
    }

    page.appendChild(
      createPagination(result.page, result.pageSize, result.totalCount, () =>
        void renderProductList(container)
      )
    );

    container.appendChild(page);
  } catch (err) {
    container.innerHTML = '';
    container.appendChild(
      createErrorBox(
        err instanceof Error ? err.message : 'Неизвестная ошибка',
        () => void renderProductList(container)
      )
    );
  }
}

function createFilters(container: HTMLElement): HTMLElement {
  const form = el('form', 'filters');

  const searchInput = el('input', 'input');
  searchInput.type = 'text';
  searchInput.placeholder = 'Поиск по названию';
  searchInput.value = state.search;

  const minInput = el('input', 'input');
  minInput.type = 'number';
  minInput.placeholder = 'Цена от';
  minInput.value = state.minPrice;

  const maxInput = el('input', 'input');
  maxInput.type = 'number';
  maxInput.placeholder = 'Цена до';
  maxInput.value = state.maxPrice;

  const sortSelect = el('select', 'input');
  const options = [
    { value: '', label: 'Без сортировки' },
    { value: 'name', label: 'Название ↑' },
    { value: 'name_desc', label: 'Название ↓' },
    { value: 'price', label: 'Цена ↑' },
    { value: 'price_desc', label: 'Цена ↓' },
  ];
  options.forEach((opt) => {
    const option = el('option', undefined, opt.label);
    option.value = opt.value;
    if (opt.value === state.sortBy) option.selected = true;
    sortSelect.appendChild(option);
  });

  const applyBtn = el('button', 'btn btn-primary', 'Применить');
  applyBtn.type = 'submit';

  const resetBtn = el('button', 'btn btn-secondary', 'Сбросить');
  resetBtn.type = 'button';
  resetBtn.addEventListener('click', () => {
    state.search = '';
    state.minPrice = '';
    state.maxPrice = '';
    state.sortBy = '';
    state.page = 1;
    void renderProductList(container);
  });

  form.append(searchInput, minInput, maxInput, sortSelect, applyBtn, resetBtn);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    state.search = searchInput.value.trim();
    state.minPrice = minInput.value.trim();
    state.maxPrice = maxInput.value.trim();
    state.sortBy = sortSelect.value;
    state.page = 1;
    void renderProductList(container);
  });

  return form;
}

function createProductCard(product: Product, onDeleted: () => void): HTMLElement {
  const card = el('article', 'product-card');

  if (product.imagePath) {
    const img = document.createElement('img');
    img.src = product.imagePath;
    img.alt = product.name;
    img.className = 'product-image';
    card.appendChild(img);
  }

  const content = el('div', 'product-card-content');
  content.appendChild(el('h3', undefined, product.name));
  content.appendChild(el('p', 'product-price', `${product.price.toFixed(2)} ₽`));

  const actions = el('div', 'product-card-actions');

  const viewBtn = el('button', 'btn btn-secondary', 'Подробнее');
  viewBtn.type = 'button';
  viewBtn.addEventListener('click', () => navigateTo(`/detail/${product.id}`));

  const editBtn = el('button', 'btn btn-secondary', 'Редактировать');
  editBtn.type = 'button';
  editBtn.addEventListener('click', () => navigateTo(`/edit/${product.id}`));

  const delBtn = el('button', 'btn btn-danger', 'Удалить');
  delBtn.type = 'button';
  delBtn.addEventListener('click', async () => {
    if (!confirm(`Удалить товар "${product.name}"?`)) return;
    delBtn.disabled = true;
    try {
      await deleteProduct(product.id);
      onDeleted();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка удаления');
      delBtn.disabled = false;
    }
  });

  actions.append(viewBtn, editBtn, delBtn);
  content.appendChild(actions);
  card.appendChild(content);

  return card;
}

function createPagination(
  currentPage: number,
  pageSize: number,
  totalCount: number,
  onNavigate: () => void
): HTMLElement {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const wrapper = el('div', 'pagination');

  const prevBtn = el('button', 'btn btn-secondary', '← Назад');
  prevBtn.type = 'button';
  prevBtn.disabled = currentPage <= 1;
  prevBtn.addEventListener('click', () => {
    state.page = currentPage - 1;
    onNavigate();
  });

  const info = el(
    'span',
    'pagination-info',
    `Страница ${currentPage} из ${totalPages} (всего: ${totalCount})`
  );

  const nextBtn = el('button', 'btn btn-secondary', 'Вперёд →');
  nextBtn.type = 'button';
  nextBtn.disabled = currentPage >= totalPages;
  nextBtn.addEventListener('click', () => {
    state.page = currentPage + 1;
    onNavigate();
  });

  wrapper.append(prevBtn, info, nextBtn);
  return wrapper;
}