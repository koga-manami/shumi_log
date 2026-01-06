"use client";

import { Ticket } from "@/types/ticket";

interface EditDeleteDialogProps {
  ticket: Ticket;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

export default function EditDeleteDialog({
  ticket,
  onClose,
  onEdit,
  onDelete,
}: EditDeleteDialogProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-sm mx-4">
        <div className="flex justify-end p-2">
          <button
            onClick={onClose}
            className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white text-lg hover:bg-red-600"
          >
            ×
          </button>
        </div>

        <div className="px-6 pb-6">
          <div className="text-center mb-6">
            <p className="text-lg font-medium">{formatDate(ticket.event_date)}</p>
            <p className="text-lg">{ticket.event_name || "-"}</p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={onEdit}
              className="flex-1 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 font-medium"
            >
              編集
            </button>
            <button
              onClick={onDelete}
              className="flex-1 py-3 bg-red-500 text-white rounded-md hover:bg-red-600 font-medium"
            >
              削除
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
