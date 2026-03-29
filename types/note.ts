/** POST /notes 建立回傳（JSON 日期為 ISO 字串）。 */
export type NoteStatus = 'pending' | 'completed';

export interface Note {
  id: string;
  identifier: string;
  creator_email: string;
  content_url: string;
  threshold: number;
  status: NoteStatus;
  is_notified: boolean;
  created_at: string;
  unlocked_at: string | null;
}

/** GET /notes 列表：content_url 僅在 status 為 completed 時有值。 */
export interface NoteListItem extends Omit<Note, 'content_url'> {
  content_url: string | null;
  /** 目前參與者人數（不含建立者）。 */
  participant_count: number;
}
