import { create } from "zustand";
import {
  borrowBook,
  createBook,
  deleteBook,
  fetchBooks as fetchBooksFromService,
  returnBook,
  updateBook,
} from "../services/bookService";
import type { Book, BookFormData, BorrowFormData } from "../types/book";

interface BookStoreState {
  books: Book[];
  isLoading: boolean;
  hasLoaded: boolean;
  fetchError: string | null;
  fetchBooks: () => Promise<void>;
  ensureBooksLoaded: () => Promise<void>;
  addBook: (formData: BookFormData) => Promise<Book>;
  editBook: (id: string, formData: BookFormData) => Promise<Book>;
  removeBook: (id: string) => Promise<void>;
  lendBook: (id: string, borrowData: BorrowFormData) => Promise<Book>;
  returnBorrowedBook: (id: string) => Promise<Book>;
}

export const useBookStore = create<BookStoreState>((set, get) => ({
  books: [],
  isLoading: false,
  hasLoaded: false,
  fetchError: null,

  // Load the catalog from books.json
  fetchBooks: async () => {
    set({ isLoading: true, fetchError: null });
    try {
      const books = await fetchBooksFromService();
      set({ books, isLoading: false, hasLoaded: true });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to load the library catalog.";
      set({ fetchError: message, isLoading: false });
    }
  },

  // Prevent redundant fetches and refreshes load data
  ensureBooksLoaded: async () => {
    const { hasLoaded, isLoading, fetchBooks } = get();
    if (!hasLoaded && !isLoading) {
      await fetchBooks();
    }
  },

  // Adds a new book to the top of catalog
  addBook: async (formData) => {
    const created = await createBook(formData, get().books);
    set((state) => ({ books: [created, ...state.books] }));
    return created;
  },

  // Updates an existing book in the catalog
  editBook: async (id, formData) => {
    const updated = await updateBook(id, formData, get().books);
    set((state) => ({
      books: state.books.map((book) => (book.id === id ? updated : book)),
    }));
    return updated;
  },

  // Removes a book from the catalog
  removeBook: async (id) => {
    await deleteBook(id, get().books);
    set((state) => ({
      books: state.books.filter((book) => book.id !== id),
    }));
  },

  // Marks an available book as borrowed
  lendBook: async (id, borrowData) => {
    const updated = await borrowBook(id, borrowData, get().books);
    set((state) => ({
      books: state.books.map((book) => (book.id === id ? updated : book)),
    }));
    return updated;
  },

  // Marks a borrowed book as available again
  returnBorrowedBook: async (id) => {
    const updated = await returnBook(id, get().books);
    set((state) => ({
      books: state.books.map((book) => (book.id === id ? updated : book)),
    }));
    return updated;
  },
}));
