"use client";

import { Ticket } from "@/types/ticket";
import { useRef } from "react";

interface TicketListProps {
  tickets: Ticket[];
  onTicketClick: (ticket: Ticket) => void;
  onTicketLongPress: (ticket: Ticket) => void;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  return `${year}/${month}/${day} ${hours}時`;
}

function getResultLabel(result: number): string {
  switch (result) {
    case 0:
      return "待ち";
    case 1:
      return "当選";
    case 2:
      return "落選";
    default:
      return "-";
  }
}

export default function TicketList({
  tickets,
  onTicketClick,
  onTicketLongPress,
}: TicketListProps) {
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);

  const handleTouchStart = (ticket: Ticket) => {
    isLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      onTicketLongPress(ticket);
    }, 1500);
  };

  const handleTouchEnd = (ticket: Ticket) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (!isLongPress.current) {
      onTicketClick(ticket);
    }
  };

  const handleTouchMove = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead className="bg-yellow-200">
          <tr>
            <th className="py-2 px-2 text-left font-medium text-gray-700 text-xs border-b border-yellow-300">
              申込日/当落日
            </th>
            <th className="py-2 px-2 text-left font-medium text-gray-700 text-xs border-b border-yellow-300">
              イベント名/日付
            </th>
            <th className="py-2 px-2 text-center font-medium text-gray-700 text-xs border-b border-yellow-300">
              当落
            </th>
            <th className="py-2 px-2 text-center font-medium text-gray-700 text-xs border-b border-yellow-300">
              枚数/金額
            </th>
            <th className="py-2 px-2 text-center font-medium text-gray-700 text-xs border-b border-yellow-300">
              支払
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket, index) => (
            <tr
              key={ticket.app_id}
              className={`cursor-pointer hover:bg-yellow-50 select-none ${
                index % 2 === 0 ? "bg-white" : "bg-yellow-50"
              }`}
              onTouchStart={() => handleTouchStart(ticket)}
              onTouchEnd={() => handleTouchEnd(ticket)}
              onTouchMove={handleTouchMove}
              onMouseDown={() => handleTouchStart(ticket)}
              onMouseUp={() => handleTouchEnd(ticket)}
              onMouseLeave={handleTouchMove}
            >
                <td className="py-2 px-2 border-b border-gray-200">
                  <div className="text-xs">{formatDate(ticket.app_date)}</div>
                  <div className="text-xs text-gray-500">
                    {formatDateTime(ticket.result_date)}
                  </div>
                </td>
                <td className="py-2 px-2 border-b border-gray-200">
                  <div className="text-xs font-medium">
                    {ticket.event_name || "-"}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatDateTime(ticket.event_date)}
                  </div>
                </td>
                <td className="py-2 px-2 text-center border-b border-gray-200">
                  <div className="text-xs">{getResultLabel(ticket.result)}</div>
                </td>
                <td className="py-2 px-2 text-center border-b border-gray-200">
                  <div className="text-xs">{ticket.amount}枚</div>
                  <div className="text-xs text-gray-500">
                    {ticket.amount > 0 ? `${(ticket.amount * 10000).toLocaleString()}円` : "-"}
                  </div>
                </td>
                <td className="py-2 px-2 text-center border-b border-gray-200">
                  <div className="text-xs">{ticket.pay_flg ? "済" : "未"}</div>
                </td>
            </tr>
          ))}
        </tbody>
      </table>
      {tickets.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          チケット申込がありません
        </div>
      )}
    </div>
  );
}
