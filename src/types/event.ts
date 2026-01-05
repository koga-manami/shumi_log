export interface PhotoInfo {
  photo_id: string;
  file_path: string;
}

export interface Event {
  log_id: string;
  date: string | null;
  event_name: string;
  place: string | null;
  seat: string | null;
  rating: number | null;
  memo: string | null;
  tags: string[];
  tags_1?: string | null;
  tags_2?: string | null;
  thumbnail_url: string | null;
  photos: string[];
  photo_details?: PhotoInfo[];
}

export interface EventCreate {
  date: string;
  event_name: string;
  place?: string;
  seat?: string;
  rating?: number;
  memo?: string;
  tags_1?: string;
  tags_2?: string;
}
