"use client";

import { useState, useEffect } from "react";
import { Event } from "@/types/event";

interface Tag {
  tag_id: string;
  name: string;
}

interface ExistingPhoto {
  photo_id: string;
  file_path: string;
  markedForDeletion?: boolean;
}

interface EventModalProps {
  onClose: () => void;
  onSubmit: (data: FormData) => void;
  editEvent?: Event | null;
  mode?: "create" | "edit";
}

function getInitialPhotos(editEvent: Event | null | undefined): ExistingPhoto[] {
  if (editEvent?.photo_details) {
    return editEvent.photo_details.map(p => ({
      photo_id: p.photo_id,
      file_path: p.file_path,
      markedForDeletion: false,
    }));
  }
  return [];
}

export default function EventModal({ onClose, onSubmit, editEvent, mode = "create" }: EventModalProps) {
  const isEditMode = mode === "edit" && editEvent;
  
  const [date, setDate] = useState(() => 
    isEditMode && editEvent?.date ? editEvent.date : new Date().toISOString().split("T")[0]
  );
  const [eventName, setEventName] = useState(() => isEditMode ? editEvent?.event_name || "" : "");
  const [place, setPlace] = useState(() => isEditMode ? editEvent?.place || "" : "");
  const [seat, setSeat] = useState(() => isEditMode ? editEvent?.seat || "" : "");
  const [rating, setRating] = useState(() => isEditMode ? editEvent?.rating || 0 : 0);
  const [memo, setMemo] = useState(() => isEditMode ? editEvent?.memo || "" : "");
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<ExistingPhoto[]>(() => getInitialPhotos(editEvent));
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
          
          // Initialize selected tags in edit mode after tags are loaded
          if (isEditMode && editEvent) {
            const selectedTagsList: Tag[] = [];
            if (editEvent.tags_1) {
              const tag1 = data.find((t: Tag) => t.tag_id === editEvent.tags_1);
              if (tag1) selectedTagsList.push(tag1);
            }
            if (editEvent.tags_2) {
              const tag2 = data.find((t: Tag) => t.tag_id === editEvent.tags_2);
              if (tag2) selectedTagsList.push(tag2);
            }
            setSelectedTags(selectedTagsList);
          }
        }
      } catch (error) {
        console.error("Failed to fetch tags:", error);
      }
    };
    fetchTags();
  }, [isEditMode, editEvent]);

  const handleTagClick = (tag: Tag) => {
    if (selectedTags.find((t) => t.tag_id === tag.tag_id)) {
      setSelectedTags(selectedTags.filter((t) => t.tag_id !== tag.tag_id));
    } else if (selectedTags.length < 2) {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async () => {
    if (!date || !eventName || !place) return;

    setIsSubmitting(true);
    
    const formData = new FormData();
    formData.append("date", date);
    formData.append("event_name", eventName);
    formData.append("place", place);
    formData.append("seat", seat);
    formData.append("rating", rating.toString());
    formData.append("memo", memo);
    formData.append("tags_1", selectedTags[0]?.tag_id || "");
    formData.append("tags_2", selectedTags[1]?.tag_id || "");
    
    if (isEditMode) {
      // Add new photos for edit mode
      newPhotos.forEach((photo) => {
        formData.append("new_images", photo);
      });
      
      // Add photo IDs to delete
      const photosToDelete = existingPhotos.filter(p => p.markedForDeletion);
      photosToDelete.forEach((photo) => {
        formData.append("delete_photo_ids", photo.photo_id);
      });
    } else {
      // Add photos for create mode
      newPhotos.forEach((photo) => {
        formData.append("photos", photo);
      });
    }

    await onSubmit(formData);
    setIsSubmitting(false);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setNewPhotos(prev => [...prev, ...Array.from(files)]);
    }
  };

  const handleTogglePhotoDelete = (photoId: string) => {
    setExistingPhotos(prev => prev.map(p => 
      p.photo_id === photoId 
        ? { ...p, markedForDeletion: !p.markedForDeletion }
        : p
    ));
  };

  const handleRemoveNewPhoto = (index: number) => {
    setNewPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleClear = () => {
    if (isEditMode && editEvent) {
      // Reset to original values in edit mode
      setDate(editEvent.date || new Date().toISOString().split("T")[0]);
      setEventName(editEvent.event_name || "");
      setPlace(editEvent.place || "");
      setSeat(editEvent.seat || "");
      setRating(editEvent.rating || 0);
      setMemo(editEvent.memo || "");
      setNewPhotos([]);
      if (editEvent.photo_details) {
        setExistingPhotos(editEvent.photo_details.map(p => ({
          photo_id: p.photo_id,
          file_path: p.file_path,
          markedForDeletion: false,
        })));
      }
    } else {
      // Clear all in create mode
      setDate(new Date().toISOString().split("T")[0]);
      setEventName("");
      setPlace("");
      setSeat("");
      setRating(0);
      setMemo("");
      setNewPhotos([]);
      setSelectedTags([]);
    }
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
              日付<span className="text-red-500 font-bold">＊</span>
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
              イベント名<span className="text-red-500 font-bold">＊</span>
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
              会場<span className="text-red-500 font-bold">＊</span>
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              写真
            </label>
            
            {/* Existing photos in edit mode */}
            {isEditMode && existingPhotos.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-2">登録済み写真</p>
                <div className="grid grid-cols-3 gap-2">
                  {existingPhotos.map((photo) => (
                    <div key={photo.photo_id} className="relative">
                      <img
                        src={photo.file_path}
                        alt="登録済み写真"
                        className={`w-full h-20 object-cover rounded ${
                          photo.markedForDeletion ? "opacity-30" : ""
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleTogglePhotoDelete(photo.photo_id)}
                        className={`absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs ${
                          photo.markedForDeletion
                            ? "bg-green-500 hover:bg-green-600"
                            : "bg-red-500 hover:bg-red-600"
                        }`}
                      >
                        {photo.markedForDeletion ? "↩" : "×"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New photos preview */}
            {newPhotos.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-2">新規追加写真</p>
                <div className="grid grid-cols-3 gap-2">
                  {newPhotos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`新規写真 ${index + 1}`}
                        className="w-full h-20 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveNewPhoto(index)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Photo upload button */}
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
              <span className="text-sm text-gray-500">
                写真を追加
              </span>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={handleSubmit}
              disabled={!date || !eventName || !place || isSubmitting}
              className="flex-1 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isSubmitting 
                ? (isEditMode ? "更新中..." : "登録中...") 
                : (isEditMode ? "更新" : "登録")}
            </button>
            <button
              onClick={handleClear}
              className="flex-1 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
            >
              {isEditMode ? "リセット" : "クリア"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
