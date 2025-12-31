"use client";

import { Photo, PhotoGroup } from "@/types/photo";
import Image from "next/image";

interface PhotoGridProps {
  photos: Photo[];
  onPhotoClick: (group: PhotoGroup) => void;
}

function MultiplePhotosIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="white"
      stroke="black"
      strokeWidth="1.5"
      className="drop-shadow-md"
    >
      <rect x="3" y="3" width="14" height="14" rx="2" fill="white" stroke="black" />
      <rect x="7" y="7" width="14" height="14" rx="2" fill="white" stroke="black" />
    </svg>
  );
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

export default function PhotoGrid({ photos, onPhotoClick }: PhotoGridProps) {
  // Group photos by log_id
  const groupedPhotos: PhotoGroup[] = [];
  const groupMap = new Map<string, PhotoGroup>();

  photos.forEach((photo) => {
    if (groupMap.has(photo.log_id)) {
      const group = groupMap.get(photo.log_id)!;
      group.photos.push(photo);
      group.photoCount++;
    } else {
      const group: PhotoGroup = {
        log_id: photo.log_id,
        event_name: photo.event_name,
        place: photo.place,
        date: photo.date,
        photos: [photo],
        photoCount: 1,
      };
      groupMap.set(photo.log_id, group);
      groupedPhotos.push(group);
    }
  });

  if (groupedPhotos.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        写真がありません
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-1">
      {groupedPhotos.map((group) => (
        <div
          key={group.log_id}
          onClick={() => onPhotoClick(group)}
          className="relative cursor-pointer"
        >
          <div className="aspect-square relative overflow-hidden">
            <Image
              src={group.photos[0].file_path}
              alt={group.event_name}
              fill
              className="object-cover"
              sizes="50vw"
            />
            {group.photoCount > 1 && (
              <div className="absolute top-2 right-2">
                <MultiplePhotosIcon />
              </div>
            )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2">
            <p className="text-xs">{formatDate(group.date)}</p>
            <p className="text-sm truncate">
              {group.event_name}@{group.place || "-"}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
