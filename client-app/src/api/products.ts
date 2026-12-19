import { request } from './client';
import type { PagedResult } from '../types/api';
import type { CreateProductPayload, Product } from '../types/models';

export interface GetProductsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
}

export function getProducts(
  params: GetProductsParams = {}
): Promise<PagedResult<Product>> {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set('page', String(params.page));
  if (params.pageSize !== undefined) query.set('pageSize', String(params.pageSize));
  if (params.search) query.set('search', params.search);
  if (params.minPrice !== undefined) query.set('minPrice', String(params.minPrice));
  if (params.maxPrice !== undefined) query.set('maxPrice', String(params.maxPrice));
  if (params.sortBy) query.set('sortBy', params.sortBy);

  const qs = query.toString();
  return request<PagedResult<Product>>(`/api/products${qs ? `?${qs}` : ''}`);
}

export function getProductById(id: number): Promise<Product> {
  return request<Product>(`/api/products/${id}`);
}

export function createProduct(
  payload: CreateProductPayload,
  image?: File
): Promise<Product> {
  const form = new FormData();
  form.append('name', payload.name);
  form.append('price', String(payload.price));
  if (image) {
    form.append('image', image);
  }

  return request<Product>('/api/products', {
    method: 'POST',
    body: form,
  });
}

export function updateProduct(
  id: number,
  payload: CreateProductPayload
): Promise<void> {
  return request<void>(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id: number): Promise<void> {
  return request<void>(`/api/products/${id}`, { method: 'DELETE' });
}