"use client";

import { useState, useEffect } from "react";

interface Tag {
  tag_id: string;
  name: string;
}

interface EventModalProps {
  onClose: () => void;
  onSubmit: (data: FormData) => void;
}

export default function EventModal({ onClose, onSubmit }: EventModalProps) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [eventName, setEventName] = useState("");
  const [place, setPlace] = useState("");
  const [seat, setSeat] = useState("");
  const [rating, setRating] = useState(0);
  const [memo, setMemo] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await fetch("/api/tags");
        if (response.ok) {
          const data = await response.json();
          setTags(data);
        }
      } catch (error) {
        console.error("Failed to fetch tags:", error);
      }
    };
    fetchTags();
  }, []);

  const handleTagClick = (tag: Tag) => {
    if (selectedTags.find((t) => t.tag_id === tag.tag_id)) {
      setSelectedTags(selectedTags.filter((t) => t.tag_id !== tag.tag_id));
    } else if (selectedTags.length < 2) {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async () => {
    if (!date || !eventName) return;

    setIsSubmitting(true);
    
    const formData = new FormData();
    formData.append("date", date);
    formData.append("event_name", eventName);
    if (place) formData.append("place", place);
    if (seat) formData.append("seat", seat);
    if (rating > 0) formData.append("rating", rating.toString());
    if (memo) formData.append("memo", memo);
    if (selectedTags[0]) formData.append("tags_1", selectedTags[0].tag_id);
    if (selectedTags[1]) formData.append("tags_2", selectedTags[1].tag_id);
    
    photos.forEach((photo) => {
      formData.append("photos", photo);
    });

    await onSubmit(formData);
    setIsSubmitting(false);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setPhotos(Array.from(files));
    }
  };

  const handleClear = () => {
    setDate(new Date().toISOString().split("T")[0]);
    setEventName("");
    setPlace("");
    setSeat("");
    setRating(0);
    setMemo("");
    setPhotos([]);
    setSelectedTags([]);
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
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              タグ
            </label>
            <input
              type="text"
              value={selectedTags.map((t) => t.name).join(", ")}
              readOnly
              placeholder="タグ"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
            />
            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag) => {
                const isSelected = selectedTags.find((t) => t.tag_id === tag.tag_id);
                const isDisabled = !isSelected && selectedTags.length >= 2;
                return (
                  <button
                    key={tag.tag_id}
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    disabled={isDisabled}
                    className={`px-3 py-1 rounded-full text-sm border ${
                      isSelected
                        ? "bg-blue-500 text-white border-blue-500"
                        : isDisabled
                        ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                        : "bg-white text-gray-700 border-gray-300 hover:border-blue-500"
                    }`}
                  >
                    #{tag.name}
                  </button>
                );
              })}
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

          <div className="flex items-center gap-2">
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
                className="hidden"
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-10 h-10 text-gray-700 hover:text-gray-900"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
                <path d="M14 3 L14 8 L19 8" />
                <path d="M14 8 L19 3" />
              </svg>
            </label>
            {photos.length > 0 && (
              <span className="text-sm text-gray-500">
                {photos.length}枚
              </span>
            )}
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
