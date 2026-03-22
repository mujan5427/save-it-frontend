import { apiFetch } from './api';
import type { Bookmark, BookmarksResponse } from '@/types/bookmark';
import type { Category } from '@/types/bookmark';

export async function fetchBookmarks(): Promise<Bookmark[]> {
  const res = await apiFetch('/bookmarks');
  const json = (await res.json()) as BookmarksResponse;
  if (json.status === 'success' && Array.isArray(json.data)) return json.data;
  return [];
}

/** 取得指定分類中的書籤列表，回傳結構同 fetchBookmarks。 */
export async function fetchBookmarksByCategory(
  categoryId: string,
): Promise<Bookmark[]> {
  const res = await apiFetch(
    `/bookmarks/categories/${encodeURIComponent(categoryId)}/bookmarks`,
  );
  if (res.status === 404) return [];
  const json = (await res.json()) as BookmarksResponse;
  if (json.status === 'success' && Array.isArray(json.data)) return json.data;
  return [];
}

export async function updateBookmarkCustom(
  id: string,
  data: {
    custom_title?: string | null;
    custom_cover_photo_url?: string | null;
  },
): Promise<void> {
  const res = await apiFetch(`/bookmarks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...(data.custom_title !== undefined && {
        custom_title: data.custom_title,
      }),
      ...(data.custom_cover_photo_url !== undefined && {
        custom_cover_photo_url: data.custom_cover_photo_url,
      }),
    }),
  });
  if (!res.ok) throw new Error(res.status === 404 ? '書籤不存在' : '更新失敗');
}

export async function deleteBookmarks(
  ids: string[],
): Promise<{ deletedCount: number }> {
  const res = await apiFetch('/bookmarks', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error('刪除失敗');
  const json = (await res.json()) as { deletedCount?: number };
  return { deletedCount: json.deletedCount ?? ids.length };
}

export async function assignBookmarkToCategory(
  bookmarkId: string,
  categoryId: string | null,
): Promise<void> {
  const res = await apiFetch(`/bookmarks/${bookmarkId}/category`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      category_id: categoryId,
    }),
  });
  if (!res.ok)
    throw new Error(res.status === 404 ? '書籤或分類不存在' : '更新失敗');
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const res = await apiFetch('/uploads/image', { method: 'POST', body: form });
  if (!res.ok) throw new Error('上傳失敗');
  const json = (await res.json()) as { key: string };
  return json.key;
}
