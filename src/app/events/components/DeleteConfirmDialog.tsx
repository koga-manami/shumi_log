"use client";

import { useState } from "react";
import { Event } from "@/types/event";

interface DeleteConfirmDialogProps {
  event: Event;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
}

function formatDateFull(dateString: string | null): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

export default function DeleteConfirmDialog({
  event,
  onClose,
  onDelete,
  onEdit,
}: DeleteConfirmDialogProps) {
  const [showFinalConfirm, setShowFinalConfirm] = useState(false);

  if (showFinalConfirm) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg w-full max-w-sm mx-4 relative">
          <button
            onClick={onClose}
            className="absolute -top-3 -right-3 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white text-xl"
          >
            ×
          </button>

          <div className="p-6 text-center">
            <p className="text-lg font-medium text-gray-900 mb-6">
              本当に削除していいですか？
            </p>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => setShowFinalConfirm(false)}
                className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
              >
                キャンセル
              </button>
              <button
                onClick={onDelete}
                className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-sm mx-4 relative">
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white text-xl"
        >
          ×
        </button>

        <div className="p-6 text-center">
          <p className="text-gray-800 mb-1">{formatDateFull(event.date)}</p>
          <p className="text-lg font-medium text-gray-900 mb-6">
            {event.event_name}
          </p>

          <div className="flex gap-4 justify-center">
            <button
              onClick={onEdit}
              className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              編集
            </button>
            <button
              onClick={() => setShowFinalConfirm(true)}
              className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
            >
              削除
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
