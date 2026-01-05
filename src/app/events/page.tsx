"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Event } from "@/types/event";
import EventList from "./components/EventList";
import EventModal from "./components/EventModal";
import DeleteConfirmDialog from "./components/DeleteConfirmDialog";
import FilterBar from "@/components/FilterBar";

function EventsPageContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  const initialTagId = searchParams.get("tag_id");
  const initialYear = searchParams.get("year");
  const initialMonth = searchParams.get("month");
  const initialSort = (searchParams.get("sort") as "asc" | "desc") || "desc";

  const fetchEvents = useCallback(async (filters?: {
    tagId: string | null;
    year: string | null;
    month: string | null;
    sort: "asc" | "desc";
  }) => {
    try {
      const params = new URLSearchParams();
      if (filters?.tagId) params.set("tag_id", filters.tagId);
      if (filters?.year) params.set("year", filters.year);
      if (filters?.month) params.set("month", filters.month);
      if (filters?.sort) params.set("sort", filters.sort);

      const response = await fetch(`/api/events?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Failed to fetch events:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchEvents({
        tagId: initialTagId,
        year: initialYear,
        month: initialMonth,
        sort: initialSort,
      });
    }
  }, [status, router, fetchEvents, initialTagId, initialYear, initialMonth, initialSort]);

  const handleFilterChange = useCallback((filters: {
    tagId: string | null;
    year: string | null;
    month: string | null;
    sort: "asc" | "desc";
  }) => {
    const params = new URLSearchParams();
    if (filters.tagId) params.set("tag_id", filters.tagId);
    if (filters.year) params.set("year", filters.year);
    if (filters.month) params.set("month", filters.month);
    if (filters.sort !== "desc") params.set("sort", filters.sort);

    const queryString = params.toString();
    router.push(queryString ? `?${queryString}` : "/events", { scroll: false });

    fetchEvents(filters);
  }, [router, fetchEvents]);

  const handleCreateEvent = async (formData: FormData) => {
    try {
      const response = await fetch("/api/events", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        setIsModalOpen(false);
        fetchEvents();
      }
    } catch (error) {
      console.error("Failed to create event:", error);
    }
  };

  const handleDeleteEvent = async () => {
    if (!deleteTarget) return;

    try {
      const response = await fetch(`/api/events/${deleteTarget.log_id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setDeleteTarget(null);
        fetchEvents();
      }
    } catch (error) {
      console.error("Failed to delete event:", error);
    }
  };

  const handleEditClick = async () => {
    if (!deleteTarget) return;
    
    // Fetch full event details including photo_details
    try {
      const response = await fetch(`/api/events/${deleteTarget.log_id}`);
      if (response.ok) {
        const eventData = await response.json();
        setEditingEvent(eventData);
        setDeleteTarget(null);
      }
    } catch (error) {
      console.error("Failed to fetch event details:", error);
    }
  };

  const handleUpdateEvent = async (formData: FormData) => {
    if (!editingEvent) return;

    try {
      const response = await fetch(`/api/events/${editingEvent.log_id}`, {
        method: "PATCH",
        body: formData,
      });

      if (response.ok) {
        setEditingEvent(null);
        fetchEvents();
      }
    } catch (error) {
      console.error("Failed to update event:", error);
    }
  };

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

      <FilterBar
        onFilterChange={handleFilterChange}
        initialTagId={initialTagId}
        initialYear={initialYear}
        initialMonth={initialMonth}
        initialSort={initialSort}
      />

      <main className="max-w-7xl mx-auto">
        <EventList events={events} onEventClick={setDeleteTarget} />
      </main>

      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-pink-400 rounded-full flex items-center justify-center text-white text-3xl shadow-lg hover:bg-pink-500 transition-colors"
      >
        +
      </button>

      {isModalOpen && (
        <EventModal
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateEvent}
          mode="create"
        />
      )}

      {editingEvent && (
        <EventModal
          onClose={() => setEditingEvent(null)}
          onSubmit={handleUpdateEvent}
          editEvent={editingEvent}
          mode="edit"
        />
      )}

      {deleteTarget && (
        <DeleteConfirmDialog
          event={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDelete={handleDeleteEvent}
          onEdit={handleEditClick}
        />
      )}
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-600">読み込み中...</p>
      </div>
    }>
      <EventsPageContent />
    </Suspense>
  );
}
