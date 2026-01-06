"use client";

import { useState } from "react";
import { Ticket } from "@/types/ticket";

interface TicketModalProps {
  onClose: () => void;
  onSubmit: (data: TicketFormData) => void;
  editTicket?: Ticket | null;
  mode?: "create" | "edit";
}

export interface TicketFormData {
  app_date: string;
  result_date: string | null;
  event_name: string;
  event_date: string | null;
  amount: number;
  pay_flg: boolean;
  result: number;
}

export default function TicketModal({
  onClose,
  onSubmit,
  editTicket,
  mode = "create",
}: TicketModalProps) {
  const isEditMode = mode === "edit" && editTicket;

  const [appDate, setAppDate] = useState(() =>
    isEditMode && editTicket?.app_date
      ? editTicket.app_date
      : new Date().toISOString().split("T")[0]
  );
  const [resultDate, setResultDate] = useState(() =>
    isEditMode && editTicket?.result_date
      ? editTicket.result_date.slice(0, 16)
      : ""
  );
  const [eventName, setEventName] = useState(() =>
    isEditMode ? editTicket?.event_name || "" : ""
  );
  const [eventDate, setEventDate] = useState(() =>
    isEditMode && editTicket?.event_date
      ? editTicket.event_date.slice(0, 16)
      : ""
  );
  const [amount, setAmount] = useState(() =>
    isEditMode ? editTicket?.amount || 1 : 1
  );
  const [price, setPrice] = useState(() =>
    isEditMode ? (editTicket?.amount || 0) * 10000 : 0
  );
  const [payFlg, setPayFlg] = useState(() =>
    isEditMode ? editTicket?.pay_flg || false : false
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!appDate || !eventName) return;

    setIsSubmitting(true);

    const formData: TicketFormData = {
      app_date: appDate,
      result_date: resultDate || null,
      event_name: eventName,
      event_date: eventDate || null,
      amount: amount,
      pay_flg: payFlg,
      result: isEditMode ? editTicket?.result || 0 : 0,
    };

    await onSubmit(formData);
    setIsSubmitting(false);
  };

  const handleClear = () => {
    if (isEditMode && editTicket) {
      setAppDate(editTicket.app_date || new Date().toISOString().split("T")[0]);
      setResultDate(editTicket.result_date?.slice(0, 16) || "");
      setEventName(editTicket.event_name || "");
      setEventDate(editTicket.event_date?.slice(0, 16) || "");
      setAmount(editTicket.amount || 1);
      setPrice((editTicket.amount || 0) * 10000);
      setPayFlg(editTicket.pay_flg || false);
    } else {
      setAppDate(new Date().toISOString().split("T")[0]);
      setResultDate("");
      setEventName("");
      setEventDate("");
      setAmount(1);
      setPrice(0);
      setPayFlg(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-end p-2">
          <button
            onClick={onClose}
            className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white text-lg hover:bg-red-600"
          >
            ×
          </button>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              申込日
            </label>
            <input
              type="date"
              value={appDate}
              onChange={(e) => setAppDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              当落日
            </label>
            <input
              type="datetime-local"
              value={resultDate}
              onChange={(e) => setResultDate(e.target.value)}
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
              イベント日
            </label>
            <input
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                枚数
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                金額
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(parseInt(e.target.value) || 0)}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">支払</label>
            <input
              type="checkbox"
              checked={payFlg}
              onChange={(e) => setPayFlg(e.target.checked)}
              className="w-5 h-5"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !appDate || !eventName}
              className="flex-1 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? isEditMode
                  ? "更新中..."
                  : "登録中..."
                : isEditMode
                  ? "更新"
                  : "登録"}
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
