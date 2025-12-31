"use client";

import { Event } from "@/types/event";

interface EventListProps {
  events: Event[];
  onEventClick: (event: Event) => void;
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
  const date = new Date(dateString);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}/${day}`;
}

export default function EventList({ events, onEventClick }: EventListProps) {
  if (events.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        イベントがありません
      </div>
    );
  }

  return (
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
              onClick={() => onEventClick(event)}
              className={`cursor-pointer hover:bg-yellow-50 ${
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
  );
}
