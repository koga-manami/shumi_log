"use client";

import { Ticket } from "@/types/ticket";
import { useLongPress } from "@/hooks/useLongPress";
import { formatDateUTC, formatDateTimeWithHour } from "@/utils/formatters";
import { getResultLabel } from "@/utils/constants";

interface TicketListProps {
  tickets: Ticket[];
  onTicketClick: (ticket: Ticket) => void;
  onTicketLongPress: (ticket: Ticket) => void;
}

function TicketRow({
  ticket,
  onTicketClick,
  onTicketLongPress,
}: {
  ticket: Ticket;
  onTicketClick: (ticket: Ticket) => void;
  onTicketLongPress: (ticket: Ticket) => void;
}) {
  const longPressHandlers = useLongPress({
    onLongPress: () => onTicketLongPress(ticket),
    onShortPress: () => onTicketClick(ticket),
  });

  return (
    <tr
      className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
      {...longPressHandlers}
    >
      <td className="py-2 px-2">
        <div className="text-xs">{formatDateUTC(ticket.app_date)}</div>
        <div className="text-xs text-gray-500">
          {formatDateTimeWithHour(ticket.result_date)}
        </div>
      </td>
      <td className="py-2 px-2">
        <div className="text-xs font-medium">{ticket.event_name || "-"}</div>
        <div className="text-xs text-gray-500">
          {formatDateTimeWithHour(ticket.event_date)}
        </div>
      </td>
      <td className="py-2 px-2 text-center">
        <div className="text-xs">{getResultLabel(ticket.result)}</div>
      </td>
      <td className="py-2 px-2 text-center">
        <div className="text-xs">{ticket.amount}枚</div>
        <div className="text-xs text-gray-500">
          {ticket.amount > 0
            ? `${(ticket.amount * 10000).toLocaleString()}円`
            : "-"}
        </div>
      </td>
      <td className="py-2 px-2 text-center">
        <div className="text-xs">{ticket.pay_flg ? "済" : "未"}</div>
      </td>
    </tr>
  );
}

export default function TicketList({
  tickets,
  onTicketClick,
  onTicketLongPress,
}: TicketListProps) {

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-yellow-50 border-b border-gray-300">
            <th className="py-2 px-2 text-left font-medium text-gray-700 text-xs">
              申込日/当落日
            </th>
            <th className="py-2 px-2 text-left font-medium text-gray-700 text-xs">
              イベント名/日付
            </th>
            <th className="py-2 px-2 text-center font-medium text-gray-700 text-xs">
              当落
            </th>
            <th className="py-2 px-2 text-center font-medium text-gray-700 text-xs">
              枚数/金額
            </th>
            <th className="py-2 px-2 text-center font-medium text-gray-700 text-xs">
              支払
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <TicketRow
              key={ticket.app_id}
              ticket={ticket}
              onTicketClick={onTicketClick}
              onTicketLongPress={onTicketLongPress}
            />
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
