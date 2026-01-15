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

function formatDateTimeToHour(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:00`;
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
  const [resultDate, setResultDate] = useState(() => {
    if (isEditMode && editTicket?.result_date) {
      return formatDateTimeToHour(editTicket.result_date);
    }
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}T18:00`;
  });
  const [eventName, setEventName] = useState(() =>
    isEditMode ? editTicket?.event_name || "" : ""
  );
  const [eventDate, setEventDate] = useState(() => {
    if (isEditMode && editTicket?.event_date) {
      return formatDateTimeToHour(editTicket.event_date);
    }
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}T18:00`;
  });
  const [amount, setAmount] = useState(() =>
    isEditMode ? editTicket?.amount || 1 : 1
  );
  const [price, setPrice] = useState(() =>
    isEditMode ? (editTicket?.amount || 0) * 10000 : 0
  );
  const [payFlg, setPayFlg] = useState(() =>
    isEditMode ? editTicket?.pay_flg || false : false
  );
  const [result, setResult] = useState(() =>
    isEditMode ? editTicket?.result || 0 : 0
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDateTimeChange = (value: string, setter: (v: string) => void) => {
    if (value) {
      const [datePart, timePart] = value.split("T");
      if (timePart) {
        const hours = timePart.split(":")[0];
        setter(`${datePart}T${hours}:00`);
      } else {
        setter(value);
      }
    } else {
      setter("");
    }
  };

  const handleSubmit = async () => {
    if (!appDate || !resultDate || !eventName || !eventDate || !amount || !price) return;

    setIsSubmitting(true);

    const formData: TicketFormData = {
      app_date: appDate,
      result_date: resultDate || null,
      event_name: eventName,
      event_date: eventDate || null,
      amount: amount,
      pay_flg: payFlg,
      result: result,
    };

    await onSubmit(formData);
    setIsSubmitting(false);
  };

  const handleClear = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    const defaultDateTime = `${year}-${month}-${day}T18:00`;

    if (isEditMode && editTicket) {
      setAppDate(editTicket.app_date || new Date().toISOString().split("T")[0]);
      setResultDate(formatDateTimeToHour(editTicket.result_date));
      setEventName(editTicket.event_name || "");
      setEventDate(formatDateTimeToHour(editTicket.event_date));
      setAmount(editTicket.amount || 1);
      setPrice((editTicket.amount || 0) * 10000);
      setPayFlg(editTicket.pay_flg || false);
      setResult(editTicket.result || 0);
    } else {
      setAppDate(new Date().toISOString().split("T")[0]);
      setResultDate(defaultDateTime);
      setEventName("");
      setEventDate(defaultDateTime);
      setAmount(1);
      setPrice(0);
      setPayFlg(false);
      setResult(0);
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
              申込日<span className="text-red-500 font-bold">＊</span>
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
              当落日<span className="text-red-500 font-bold">＊</span>
            </label>
            <input
              type="datetime-local"
              value={resultDate}
              onChange={(e) => handleDateTimeChange(e.target.value, setResultDate)}
              step="3600"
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
              イベント日<span className="text-red-500 font-bold">＊</span>
            </label>
            <input
              type="datetime-local"
              value={eventDate}
              onChange={(e) => handleDateTimeChange(e.target.value, setEventDate)}
              step="3600"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                枚数<span className="text-red-500 font-bold">＊</span>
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
                金額<span className="text-red-500 font-bold">＊</span>
              </label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(parseInt(e.target.value.replace(/[^0-9]/g, "")) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              当落
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setResult(0)}
                className="flex-1 py-2 px-4 rounded-full border-2 transition-colors"
                style={
                  result === 0
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#374151" }
                }
              >
                待ち
              </button>
              <button
                type="button"
                onClick={() => setResult(1)}
                className="flex-1 py-2 px-4 rounded-full border-2 transition-colors"
                style={
                  result === 1
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#374151" }
                }
              >
                当選
              </button>
              <button
                type="button"
                onClick={() => setResult(2)}
                className="flex-1 py-2 px-4 rounded-full border-2 transition-colors"
                style={
                  result === 2
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#374151" }
                }
              >
                落選
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              支払
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPayFlg(false)}
                className="flex-1 py-2 px-4 rounded-full border-2 transition-colors"
                style={
                  !payFlg
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#374151" }
                }
              >
                未
              </button>
              <button
                type="button"
                onClick={() => setPayFlg(true)}
                className="flex-1 py-2 px-4 rounded-full border-2 transition-colors"
                style={
                  payFlg
                    ? { backgroundColor: "#e6f3ff", borderColor: "#3399ff", color: "#3399ff" }
                    : { backgroundColor: "white", borderColor: "#d1d5db", color: "#374151" }
                }
              >
                済
              </button>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !appDate || !resultDate || !eventName || !eventDate || !amount || !price}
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
