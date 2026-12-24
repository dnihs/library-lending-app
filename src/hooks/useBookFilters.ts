import { useMemo, useState } from "react";
import type { Book } from "../types/book";

export type SortOption = "title-asc" | "title-desc" | "year-desc" | "year-asc";

// Manage search, filters, and sorting for catalog page
export function useBookFilters(books: Book[]) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("title-asc");

  // Set filtering to only re runs when inputs change
  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matching = books.filter((book) => {
      const matchesQuery =
        query === "" ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.isbn.toLowerCase().includes(query);

      const matchesGenre =
        selectedGenre === "all" || book.genre === selectedGenre;

      const matchesStatus =
        selectedStatus === "all" || book.status === selectedStatus;

      return matchesQuery && matchesGenre && matchesStatus;
    });

    return [...matching].sort((a, b) => {
      switch (sortBy) {
        case "title-desc":
          return b.title.localeCompare(a.title);
        case "year-desc":
          return b.publishedYear - a.publishedYear;
        case "year-asc":
          return a.publishedYear - b.publishedYear;
        case "title-asc":
        default:
          return a.title.localeCompare(b.title);
      }
    });
  }, [books, searchQuery, selectedGenre, selectedStatus, sortBy]);

  // Check whether any filter or sort differs from default
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedGenre !== "all" ||
    selectedStatus !== "all" ||
    sortBy !== "title-asc";

  // Restore search, filters and sort to initial defaults.
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedGenre("all");
    setSelectedStatus("all");
    setSortBy("title-asc");
  };

  return {
    searchQuery,
    setSearchQuery,
    selectedGenre,
    setSelectedGenre,
    selectedStatus,
    setSelectedStatus,
    sortBy,
    setSortBy,
    filteredBooks,
    hasActiveFilters,
    resetFilters,
  };
}
