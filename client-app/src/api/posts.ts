import { request } from './client';
import type {
  CreatePostPayload,
  Post,
  UpdatePostPayload,
} from '../types/models';

export function getAllPosts(): Promise<Post[]> {
  return request<Post[]>('/api/posts');
}

export function getPostById(id: number): Promise<Post> {
  return request<Post>(`/api/posts/${id}`);
}

export function createPost(payload: CreatePostPayload): Promise<Post> {
  return request<Post>('/api/posts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updatePost(
  id: number,
  payload: UpdatePostPayload
): Promise<Post> {
  return request<Post>(`/api/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deletePost(id: number): Promise<void> {
  return request<void>(`/api/posts/${id}`, { method: 'DELETE' });
}