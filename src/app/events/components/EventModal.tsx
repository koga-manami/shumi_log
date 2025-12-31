"use client";

import { useState } from "react";

interface EventModalProps {
  onClose: () => void;
  onSubmit: (data: {
    date: string;
    event_name: string;
    place?: string;
    seat?: string;
    rating?: number;
    memo?: string;
  }) => void;
}

export default function EventModal({ onClose, onSubmit }: EventModalProps) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [eventName, setEventName] = useState("");
  const [place, setPlace] = useState("");
  const [seat, setSeat] = useState("");
  const [rating, setRating] = useState(0);
  const [memo, setMemo] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!date || !eventName) return;

    setIsSubmitting(true);
    await onSubmit({
      date,
      event_name: eventName,
      place: place || undefined,
      seat: seat || undefined,
      rating: rating > 0 ? rating : undefined,
      memo: memo || undefined,
    });
    setIsSubmitting(false);
  };

  const handleClear = () => {
    setDate(new Date().toISOString().split("T")[0]);
    setEventName("");
    setPlace("");
    setSeat("");
    setRating(0);
    setMemo("");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-10 z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[85vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white text-xl"
        >
          ×
        </button>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              日付
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              イベント名
            </label>
            <input
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="イベント名"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              会場
            </label>
            <input
              type="text"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              placeholder="会場"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              席
            </label>
            <input
              type="text"
              value={seat}
              onChange={(e) => setSeat(e.target.value)}
              placeholder="席"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              評価
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((starIndex) => {
                const fullStarValue = starIndex * 2;
                const halfStarValue = fullStarValue - 1;
                
                return (
                  <div key={starIndex} className="relative text-2xl cursor-pointer select-none">
                    {/* Background gray star */}
                    <span className="text-gray-300">★</span>
                    
                    {/* Yellow overlay based on rating */}
                    {rating >= halfStarValue && (
                      <span 
                        className="absolute left-0 top-0 overflow-hidden text-yellow-400 pointer-events-none"
                        style={{ width: rating >= fullStarValue ? "100%" : "50%" }}
                      >
                        ★
                      </span>
                    )}
                    
                    {/* Clickable left half (half star) */}
                    <button
                      type="button"
                      onClick={() => setRating(rating === halfStarValue ? 0 : halfStarValue)}
                      className="absolute left-0 top-0 w-1/2 h-full opacity-0"
                      aria-label={`${halfStarValue}点`}
                    />
                    
                    {/* Clickable right half (full star) */}
                    <button
                      type="button"
                      onClick={() => setRating(rating === fullStarValue ? 0 : fullStarValue)}
                      className="absolute right-0 top-0 w-1/2 h-full opacity-0"
                      aria-label={`${fullStarValue}点`}
                    />
                  </div>
                );
              })}
              <span className="ml-2 text-sm text-gray-500 self-center">
                {rating > 0 ? `${rating / 2}/5` : ""}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              メモ
            </label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="メモ"
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={handleSubmit}
              disabled={!date || !eventName || isSubmitting}
              className="flex-1 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "登録中..." : "登録"}
            </button>
            <button
              onClick={handleClear}
              className="flex-1 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
            >
              クリア
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
