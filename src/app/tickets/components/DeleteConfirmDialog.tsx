"use client";

import { Ticket } from "@/types/ticket";

interface DeleteConfirmDialogProps {
  ticket: Ticket;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteConfirmDialog({
  ticket,
  onClose,
  onConfirm,
}: DeleteConfirmDialogProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-sm mx-4 p-6">
        <p className="text-center text-lg mb-6">
          「{ticket.event_name || "-"}」を削除してもよろしいですか？
        </p>

        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
          >
            キャンセル
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            削除する
          </button>
        </div>
      </div>
    </div>
  );
}
