"use client";

import { useState } from "react";
import { Ticket } from "@/types/ticket";

interface QuickUpdateModalProps {
  ticket: Ticket;
  onClose: () => void;
  onUpdate: (result: number, payFlg: boolean) => void;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

export default function QuickUpdateModal({
  ticket,
  onClose,
  onUpdate,
}: QuickUpdateModalProps) {
  const [result, setResult] = useState(ticket.result);
  const [payFlg, setPayFlg] = useState(ticket.pay_flg);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = async () => {
    setIsSubmitting(true);
    await onUpdate(result, payFlg);
    setIsSubmitting(false);
  };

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

          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-2">当落</p>
            <div className="flex gap-2">
              <button
                onClick={() => setResult(0)}
                className="flex-1 py-2 rounded-full border-2"
                style={
                  result === 0
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#4b5563" }
                }
              >
                待ち
              </button>
              <button
                onClick={() => setResult(1)}
                className="flex-1 py-2 rounded-full border-2"
                style={
                  result === 1
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#4b5563" }
                }
              >
                当選
              </button>
              <button
                onClick={() => setResult(2)}
                className="flex-1 py-2 rounded-full border-2"
                style={
                  result === 2
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#4b5563" }
                }
              >
                落選
              </button>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-2">支払</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPayFlg(false)}
                className="flex-1 py-2 rounded-full border-2"
                style={
                  !payFlg
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#4b5563" }
                }
              >
                未
              </button>
              <button
                onClick={() => setPayFlg(true)}
                className="flex-1 py-2 rounded-full border-2"
                style={
                  payFlg
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#4b5563" }
                }
              >
                済
              </button>
            </div>
          </div>

          <button
            onClick={handleUpdate}
            disabled={isSubmitting}
            className="w-full py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "更新中..." : "更新"}
          </button>
        </div>
      </div>
    </div>
  );
}
