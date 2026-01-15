"use client";

import { useState, useRef, useCallback } from "react";
import { Event } from "@/types/event";

interface EventListProps {
  events: Event[];
  onEventClick: (event: Event) => void;
  onEventLongPress: (event: Event) => void;
}

function MemoModal({ memo, photos, onClose }: { memo: string; photos: string[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 p-4 relative max-h-[80vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white text-xl"
        >
          ×
        </button>
        <h3 className="text-lg font-medium mb-3">メモ</h3>
        <div className="whitespace-pre-wrap text-gray-700 mb-4">
          {memo || "メモはありません"}
        </div>
        {photos.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">写真</h4>
            <div className="grid grid-cols-2 gap-2">
              {photos.map((photo, index) => (
                <img
                  key={index}
                  src={photo}
                  alt={`写真 ${index + 1}`}
                  className="w-full h-auto rounded-md object-cover aspect-square"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StarRating({ rating }: { rating: number | null }) {
  const ratingValue = rating || 0;
  const maxStars = 5;

  return (
    <div className="flex text-sm">
      {[...Array(maxStars)].map((_, i) => {
        const starValue = (i + 1) * 2;
        const halfStarValue = starValue - 1;
        
        if (ratingValue >= starValue) {
          // Full star (yellow)
          return <span key={i} className="text-yellow-400">★</span>;
        } else if (ratingValue >= halfStarValue) {
          // Half star (left half yellow, right half gray)
          return (
            <span key={i} className="relative inline-block">
              <span className="text-gray-300">★</span>
              <span 
                className="absolute left-0 top-0 overflow-hidden text-yellow-400"
                style={{ width: "50%" }}
              >
                ★
              </span>
            </span>
          );
        } else {
          // Empty star (gray)
          return <span key={i} className="text-gray-300">★</span>;
        }
      })}
    </div>
  );
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "-";
  const parts = dateString.split("-");
  if (parts.length !== 3) return "-";
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  return `${month}/${day}`;
}

export default function EventList({ events, onEventLongPress }: EventListProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);

  const handleTouchStart = useCallback((event: Event) => {
    isLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      onEventLongPress(event);
    }, 1500);
  }, [onEventLongPress]);

  const handleTouchEnd = useCallback((event: Event) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (!isLongPress.current) {
      // Short tap - show memo/photos
      setSelectedEvent(event);
    }
  }, []);

  const handleTouchMove = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  if (events.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        イベントがありません
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-yellow-200">
            <tr>
              <th className="px-2 py-2 text-left font-medium text-gray-700 border-b border-yellow-300">日付</th>
              <th className="px-2 py-2 text-left font-medium text-gray-700 border-b border-yellow-300">イベント</th>
              <th className="px-2 py-2 text-left font-medium text-gray-700 border-b border-yellow-300">会場/席</th>
              <th className="px-2 py-2 text-left font-medium text-gray-700 border-b border-yellow-300">評価</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event, index) => (
              <tr
                key={event.log_id}
                onTouchStart={() => handleTouchStart(event)}
                onTouchEnd={() => handleTouchEnd(event)}
                onTouchMove={handleTouchMove}
                onMouseDown={() => handleTouchStart(event)}
                onMouseUp={() => handleTouchEnd(event)}
                onMouseLeave={handleTouchMove}
                className={`cursor-pointer hover:bg-yellow-50 select-none ${
                  index % 2 === 0 ? "bg-white" : "bg-yellow-50"
                }`}
              >
                <td className="px-2 py-2 border-b border-gray-200 whitespace-nowrap">
                  {formatDate(event.date)}
                </td>
                <td className="px-2 py-2 border-b border-gray-200">
                  {event.event_name}
                </td>
                <td className="px-2 py-2 border-b border-gray-200 text-xs">
                  <div>{event.place || "-"}</div>
                  <div className="text-gray-500">{event.seat || ""}</div>
                </td>
                <td className="px-2 py-2 border-b border-gray-200">
                  <StarRating rating={event.rating} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedEvent && (
        <MemoModal 
          memo={selectedEvent.memo || ""} 
          photos={selectedEvent.photos || []} 
          onClose={() => setSelectedEvent(null)} 
        />
      )}
    </>
  );
}
