"use client";

import { useEffect, useState } from "react";

interface Tag {
  tag_id: string;
  name: string;
}

interface FilterBarProps {
  onFilterChange: (filters: {
    tagId: string | null;
    year: string | null;
    month: string | null;
    sort: "asc" | "desc";
  }) => void;
  initialTagId?: string | null;
  initialYear?: string | null;
  initialMonth?: string | null;
  initialSort?: "asc" | "desc";
}

export default function FilterBar({
  onFilterChange,
  initialTagId = null,
  initialYear = null,
  initialMonth = null,
  initialSort = "desc",
}: FilterBarProps) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(initialTagId);
  const [selectedYear, setSelectedYear] = useState<string | null>(initialYear);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(initialMonth);
  const [sort, setSort] = useState<"asc" | "desc">(initialSort);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await fetch("/api/tags");
        if (response.ok) {
          const data = await response.json();
          setTags(data);
        }
      } catch (error) {
        console.error("Failed to fetch tags:", error);
      }
    };
    fetchTags();
  }, []);

  useEffect(() => {
    onFilterChange({
      tagId: selectedTagId,
      year: selectedYear,
      month: selectedMonth,
      sort,
    });
  }, [selectedTagId, selectedYear, selectedMonth, sort, onFilterChange]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="bg-yellow-50 px-4 py-2 flex items-center gap-2 overflow-x-auto">
      <select
        value={selectedTagId || ""}
        onChange={(e) => setSelectedTagId(e.target.value || null)}
        className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white"
      >
        <option value="">All</option>
        {tags.map((tag) => (
          <option key={tag.tag_id} value={tag.tag_id}>
            {tag.name}
          </option>
        ))}
      </select>

      <select
        value={selectedYear || ""}
        onChange={(e) => setSelectedYear(e.target.value || null)}
        className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white"
      >
        <option value="">年</option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>

      <select
        value={selectedMonth || ""}
        onChange={(e) => setSelectedMonth(e.target.value || null)}
        className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white"
      >
        <option value="">月</option>
        {months.map((month) => (
          <option key={month} value={month}>
            {month}月
          </option>
        ))}
      </select>

      <button
        onClick={() => setSort(sort === "desc" ? "asc" : "desc")}
        className="px-3 py-1 border border-gray-300 rounded-md text-sm bg-white flex items-center gap-1"
      >
        {sort === "desc" ? "▼" : "▲"}
        {sort === "desc" ? "▼" : "▲"}
      </button>
    </div>
  );
}
