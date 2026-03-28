/** 與 GET/POST /notes 回傳的 NoteResponseDto 一致（JSON 日期為 ISO 字串）。 */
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
