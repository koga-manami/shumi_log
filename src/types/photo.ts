export interface Photo {
  photo_id: string;
  log_id: string;
  file_path: string;
  event_name: string;
  place: string | null;
  date: string | null;
  tags_1: string | null;
  tags_2: string | null;
}

export interface PhotoGroup {
  log_id: string;
  event_name: string;
  place: string | null;
  date: string | null;
  photos: Photo[];
  photoCount: number;
}
