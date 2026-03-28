import { apiFetch } from './api';
import type { Note, NoteListItem } from '@/types/note';

export async function fetchNotes(): Promise<NoteListItem[]> {
  const res = await apiFetch('/notes');
  if (!res.ok) throw new Error(`Failed to load notes (${res.status})`);
  const json = (await res.json()) as unknown;
  if (!Array.isArray(json)) throw new Error('Invalid notes response');
  return json as NoteListItem[];
}

export async function createNote(body: {
  content_url: string;
  threshold?: number;
}): Promise<Note> {
  const res = await apiFetch('/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content_url: body.content_url,
      ...(body.threshold !== undefined && { threshold: body.threshold }),
    }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(err?.message ?? `建立紙條失敗 (${res.status})`);
  }
  return (await res.json()) as Note;
}
