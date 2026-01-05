"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Photo, PhotoGroup } from "@/types/photo";
import PhotoGrid from "./components/PhotoGrid";
import PhotoModal from "./components/PhotoModal";
import FilterBar from "@/components/FilterBar";

function PhotosPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<PhotoGroup | null>(null);

  const initialTagId = searchParams.get("tag_id");
  const initialYear = searchParams.get("year");
  const initialMonth = searchParams.get("month");
  const initialSort = (searchParams.get("sort") as "asc" | "desc") || "desc";

  const fetchPhotos = useCallback(async (filters?: {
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

      const response = await fetch(`/api/photos?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setPhotos(data);
      }
    } catch (error) {
      console.error("Failed to fetch photos:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchPhotos({
        tagId: initialTagId,
        year: initialYear,
        month: initialMonth,
        sort: initialSort,
      });
    }
  }, [status, router, fetchPhotos, initialTagId, initialYear, initialMonth, initialSort]);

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
    router.push(queryString ? `?${queryString}` : "/photos", { scroll: false });

    fetchPhotos(filters);
  }, [router, fetchPhotos]);

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-yellow-100 p-4">
        <h1 className="text-2xl font-bold text-center text-gray-800">log</h1>
      </header>

      <FilterBar
        onFilterChange={handleFilterChange}
        initialTagId={initialTagId}
        initialYear={initialYear}
        initialMonth={initialMonth}
        initialSort={initialSort}
      />

      <main className="pb-20">
        <PhotoGrid photos={photos} onPhotoClick={setSelectedGroup} />
      </main>

      {selectedGroup && (
        <PhotoModal group={selectedGroup} onClose={() => setSelectedGroup(null)} />
      )}
    </div>
  );
}

export default function PhotosPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    }>
      <PhotosPageContent />
    </Suspense>
  );
}
