import { apiFetch } from './api';
import type { Bookmark, BookmarksResponse } from '@/types/bookmark';
import type { Category } from '@/types/bookmark';

export async function fetchBookmarks(
  creatorEmail: string,
): Promise<Bookmark[]> {
  const email = encodeURIComponent(creatorEmail);
  const res = await apiFetch(`/bookmarks?creator_email=${email}`);
  const json = (await res.json()) as BookmarksResponse;
  if (json.status === 'success' && Array.isArray(json.data)) return json.data;
  return [];
}

/** 取得指定分類中的書籤列表，回傳結構同 fetchBookmarks。 */
export async function fetchBookmarksByCategory(
  categoryId: string,
  creatorEmail: string,
): Promise<Bookmark[]> {
  const email = encodeURIComponent(creatorEmail);
  const res = await apiFetch(
    `/bookmarks/categories/${encodeURIComponent(categoryId)}/bookmarks?creator_email=${email}`,
  );
  if (res.status === 404) return [];
  const json = (await res.json()) as BookmarksResponse;
  if (json.status === 'success' && Array.isArray(json.data)) return json.data;
  return [];
}

export async function updateBookmarkCustom(
  id: string,
  creatorEmail: string,
  data: {
    custom_title?: string | null;
    custom_cover_photo_url?: string | null;
  },
): Promise<void> {
  const res = await apiFetch(`/bookmarks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creator_email: creatorEmail,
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
  creatorEmail: string,
): Promise<{ deletedCount: number }> {
  const res = await apiFetch('/bookmarks', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids, creator_email: creatorEmail }),
  });
  if (!res.ok) throw new Error('刪除失敗');
  const json = (await res.json()) as { deletedCount?: number };
  return { deletedCount: json.deletedCount ?? ids.length };
}

export async function assignBookmarkToCategory(
  bookmarkId: string,
  creatorEmail: string,
  categoryId: string | null,
): Promise<void> {
  const res = await apiFetch(`/bookmarks/${bookmarkId}/category`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creator_email: creatorEmail,
      category_id: categoryId,
    }),
  });
  if (!res.ok)
    throw new Error(res.status === 404 ? '書籤或分類不存在' : '更新失敗');
}

export async function uploadImage(
  file: File,
  creatorEmail: string,
): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('creator_email', creatorEmail);
  const res = await apiFetch('/uploads/image', { method: 'POST', body: form });
  if (!res.ok) throw new Error('上傳失敗');
  const json = (await res.json()) as { key: string };
  return json.key;
}
