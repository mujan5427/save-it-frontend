import { apiFetch } from './api';
import type { Category } from '@/types/bookmark';

export async function fetchCategories(): Promise<Category[]> {
  const res = await apiFetch('/bookmarks/categories');
  if (!res.ok) return [];
  const data = (await res.json()) as Category[];
  return Array.isArray(data) ? data : [];
}

export async function createCategory(name: string): Promise<Category> {
  const res = await apiFetch('/bookmarks/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: name.trim() }),
  });
  if (!res.ok) throw new Error('建立分類失敗');
  return res.json() as Promise<Category>;
}

export async function updateCategory(id: string, name: string): Promise<void> {
  const res = await apiFetch(`/bookmarks/categories/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: name.trim() }),
  });
  if (!res.ok) throw new Error(res.status === 404 ? '分類不存在' : '更新失敗');
}

export async function deleteCategories(ids: string[]): Promise<{ deletedCount: number }> {
  const res = await apiFetch('/bookmarks/categories', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error(res.status === 404 ? '分類不存在' : '刪除失敗');
  const json = (await res.json()) as { deletedCount?: number };
  return { deletedCount: json.deletedCount ?? ids.length };
}
