export type OgStatus = 'pending' | 'processing' | 'done' | 'error';

export interface Bookmark {
  id: string;
  url: string;
  creator_email: string;
  cover_photo_url: string | null;
  thumbnail_url?: string | null;
  title: string | null;
  description: string | null;
  og_status: OgStatus;
  createdAt: string;
}

export interface BookmarksResponse {
  status: 'success' | 'fail';
  data: Bookmark[] | null;
}
