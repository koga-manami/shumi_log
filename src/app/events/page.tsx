"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Event } from "@/types/event";
import EventList from "./components/EventList";
import EventModal from "./components/EventModal";
import DeleteConfirmDialog from "./components/DeleteConfirmDialog";

export default function EventsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      const response = await fetch("/api/events");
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
      fetchEvents();
    }
  }, [status, router, fetchEvents]);

  const handleCreateEvent = async (eventData: {
    date: string;
    event_name: string;
    place?: string;
    seat?: string;
    rating?: number;
    memo?: string;
  }) => {
    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventData),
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
        />
      )}

      {deleteTarget && (
        <DeleteConfirmDialog
          event={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDelete={handleDeleteEvent}
        />
      )}
    </div>
  );
}
