"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Ticket } from "@/types/ticket";
import TicketList from "./components/TicketList";
import TicketModal, { TicketFormData } from "./components/TicketModal";
import QuickUpdateModal from "./components/QuickUpdateModal";
import EditDeleteDialog from "./components/EditDeleteDialog";
import DeleteConfirmDialog from "./components/DeleteConfirmDialog";

function TicketsPageContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quickUpdateTarget, setQuickUpdateTarget] = useState<Ticket | null>(null);
  const [editDeleteTarget, setEditDeleteTarget] = useState<Ticket | null>(null);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<Ticket | null>(null);

  const [selectedYear, setSelectedYear] = useState<string | null>(
    searchParams.get("year")
  );
  const [selectedMonth, setSelectedMonth] = useState<string | null>(
    searchParams.get("month")
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(
    (searchParams.get("sort") as "asc" | "desc") || "desc"
  );

  const fetchTickets = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedYear) params.set("year", selectedYear);
      if (selectedMonth) params.set("month", selectedMonth);
      if (sortOrder) params.set("sort", sortOrder);

      const response = await fetch(`/api/tickets?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
      }
    } catch (error) {
      console.error("Failed to fetch tickets:", error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedYear, selectedMonth, sortOrder]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchTickets();
    }
  }, [status, router, fetchTickets]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedYear) params.set("year", selectedYear);
    if (selectedMonth) params.set("month", selectedMonth);
    if (sortOrder !== "desc") params.set("sort", sortOrder);

    const queryString = params.toString();
    router.push(queryString ? `?${queryString}` : "/tickets", { scroll: false });
  }, [selectedYear, selectedMonth, sortOrder, router]);

  const handleCreateTicket = async (formData: TicketFormData) => {
    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsModalOpen(false);
        fetchTickets();
      }
    } catch (error) {
      console.error("Failed to create ticket:", error);
    }
  };

  const handleUpdateTicket = async (formData: TicketFormData) => {
    if (!editingTicket) return;

    try {
      const response = await fetch(`/api/tickets/${editingTicket.app_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setEditingTicket(null);
        fetchTickets();
      }
    } catch (error) {
      console.error("Failed to update ticket:", error);
    }
  };

  const handleQuickUpdate = async (result: number, payFlg: boolean) => {
    if (!quickUpdateTarget) return;

    try {
      // Update result
      await fetch(`/api/tickets/${quickUpdateTarget.app_id}/result`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ result }),
      });

      // Update pay_flg
      await fetch(`/api/tickets/${quickUpdateTarget.app_id}/pay_flg`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pay_flg: payFlg }),
      });

      setQuickUpdateTarget(null);
      fetchTickets();
    } catch (error) {
      console.error("Failed to quick update ticket:", error);
    }
  };

  const handleDeleteTicket = async () => {
    if (!deleteConfirmTarget) return;

    try {
      const response = await fetch(`/api/tickets/${deleteConfirmTarget.app_id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setDeleteConfirmTarget(null);
        setEditDeleteTarget(null);
        fetchTickets();
      }
    } catch (error) {
      console.error("Failed to delete ticket:", error);
    }
  };

  const handleTicketClick = (ticket: Ticket) => {
    setQuickUpdateTarget(ticket);
  };

  const handleTicketLongPress = (ticket: Ticket) => {
    setEditDeleteTarget(ticket);
  };

  const handleEditClick = () => {
    if (editDeleteTarget) {
      setEditingTicket(editDeleteTarget);
      setEditDeleteTarget(null);
    }
  };

  const handleDeleteClick = () => {
    if (editDeleteTarget) {
      setDeleteConfirmTarget(editDeleteTarget);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-600">読み込み中...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-yellow-100 border-b border-yellow-200">
        <div className="max-w-7xl mx-auto py-3 px-4 flex items-center justify-between">
          <button className="text-gray-600 text-xl">☰</button>
          <h1 className="text-xl font-bold text-gray-800">log</h1>
          <div className="w-6"></div>
        </div>
      </header>

      <div className="bg-yellow-50 border-b border-yellow-200 py-2 px-4">
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedYear || ""}
            onChange={(e) => setSelectedYear(e.target.value || null)}
            className="px-3 py-1 rounded-full bg-white border border-gray-300 text-sm"
          >
            <option value="">All</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={selectedMonth || ""}
            onChange={(e) => setSelectedMonth(e.target.value || null)}
            className="px-3 py-1 rounded-full bg-white border border-gray-300 text-sm"
          >
            <option value="">All</option>
            {months.map((month) => (
              <option key={month} value={month}>
                {month}月
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 ml-auto">
            <button
              onClick={() => setSortOrder("asc")}
              className={`text-lg ${sortOrder === "asc" ? "text-gray-800" : "text-gray-400"}`}
            >
              ▲
            </button>
            <button
              onClick={() => setSortOrder("desc")}
              className={`text-lg ${sortOrder === "desc" ? "text-gray-800" : "text-gray-400"}`}
            >
              ▼
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto">
        <TicketList
          tickets={tickets}
          onTicketClick={handleTicketClick}
          onTicketLongPress={handleTicketLongPress}
        />
      </main>

      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-pink-400 rounded-full flex items-center justify-center text-white text-3xl shadow-lg hover:bg-pink-500 transition-colors"
      >
        +
      </button>

      {isModalOpen && (
        <TicketModal
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateTicket}
          mode="create"
        />
      )}

      {editingTicket && (
        <TicketModal
          onClose={() => setEditingTicket(null)}
          onSubmit={handleUpdateTicket}
          editTicket={editingTicket}
          mode="edit"
        />
      )}

      {quickUpdateTarget && (
        <QuickUpdateModal
          ticket={quickUpdateTarget}
          onClose={() => setQuickUpdateTarget(null)}
          onUpdate={handleQuickUpdate}
        />
      )}

      {editDeleteTarget && !deleteConfirmTarget && (
        <EditDeleteDialog
          ticket={editDeleteTarget}
          onClose={() => setEditDeleteTarget(null)}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
        />
      )}

      {deleteConfirmTarget && (
        <DeleteConfirmDialog
          ticket={deleteConfirmTarget}
          onClose={() => {
            setDeleteConfirmTarget(null);
            setEditDeleteTarget(null);
          }}
          onConfirm={handleDeleteTicket}
        />
      )}
    </div>
  );
}

export default function TicketsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <p className="text-gray-600">読み込み中...</p>
        </div>
      }
    >
      <TicketsPageContent />
    </Suspense>
  );
}
