"use client";

import { PhotoGroup } from "@/types/photo";
import Image from "next/image";

interface PhotoModalProps {
  group: PhotoGroup;
  onClose: () => void;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

export default function PhotoModal({ group, onClose }: PhotoModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 overflow-y-auto">
      <div className="min-h-screen">
        <button
          onClick={onClose}
          className="fixed top-4 right-4 w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white text-2xl z-60"
        >
          ×
        </button>

        <div className="pt-16 pb-8 px-2">
          <div className="text-white text-center mb-4">
            <p className="text-sm">{formatDate(group.date)}</p>
            <p className="text-lg">
              {group.event_name}@{group.place || "-"}
            </p>
          </div>

          <div className="space-y-2">
            {group.photos.map((photo) => (
              <div key={photo.photo_id} className="relative w-full">
                <Image
                  src={photo.file_path}
                  alt={group.event_name}
                  width={1200}
                  height={1200}
                  className="w-full h-auto"
                  style={{ maxHeight: "80vh", objectFit: "contain" }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
