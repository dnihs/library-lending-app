import type { Book, BookFormData, BorrowFormData } from "../types/book";
import { resolveAssetUrl } from "../utils/assetUrl";

// Single source for the JSON catalog path
export const BOOKS_DATA_URL = resolveAssetUrl("data/books.json");

const DEFAULT_COVER_IMAGE = "images/book-cover-default.svg";

const SIMULATED_DELAY_MS = 200;

// Simulated network latency for client side CRUD operations
function delay(ms: number = SIMULATED_DELAY_MS): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// Removes hyphens/ spaces etc so ISBN uniqueness checks are correct
function normalizeIsbn(isbn: string): string {
  return isbn.replace(/[-\s]/g, "").toUpperCase();
}

// Fetch initial catalog from books.json
export async function fetchBooks(): Promise<Book[]> {
  const response = await fetch(BOOKS_DATA_URL);

  if (!response.ok) {
    throw new Error(
      `Failed to load library catalog (HTTP ${response.status}).`,
    );
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid catalog data format received from books.json.");
  }

  return data as Book[];
}

// Validates and builds a new book record
export async function createBook(
  formData: BookFormData,
  existingBooks: Book[],
): Promise<Book> {
  await delay();

  const normalizedNewIsbn = normalizeIsbn(formData.isbn);
  const duplicate = existingBooks.some(
    (book) => normalizeIsbn(book.isbn) === normalizedNewIsbn,
  );

  if (duplicate) {
    throw new Error("A book with this ISBN already exists in the catalog.");
  }

  const newBook: Book = {
    id: String(Date.now()),
    title: formData.title.trim(),
    author: formData.author.trim(),
    isbn: formData.isbn.trim(),
    genre: formData.genre,
    publishedYear: Number.parseInt(formData.publishedYear, 10),
    description: formData.description.trim(),
    coverImage: DEFAULT_COVER_IMAGE,
    status: "available",
    borrowerName: null,
    dueDate: null,
  };

  return newBook;
}

// Updating an existing book record
export async function updateBook(
  id: string,
  formData: BookFormData,
  existingBooks: Book[],
): Promise<Book> {
  await delay();

  const target = existingBooks.find((book) => book.id === id);
  if (!target) {
    throw new Error("Book not found. It may have been deleted.");
  }

  const normalizedUpdatedIsbn = normalizeIsbn(formData.isbn);
  const duplicate = existingBooks.some(
    (book) =>
      book.id !== id && normalizeIsbn(book.isbn) === normalizedUpdatedIsbn,
  );

  if (duplicate) {
    throw new Error(
      "Another book with this ISBN already exists in the catalog.",
    );
  }

  return {
    ...target,
    title: formData.title.trim(),
    author: formData.author.trim(),
    isbn: formData.isbn.trim(),
    genre: formData.genre,
    publishedYear: Number.parseInt(formData.publishedYear, 10),
    description: formData.description.trim(),
  };
}

// Deleting a book record by ID
export async function deleteBook(
  id: string,
  existingBooks: Book[],
): Promise<string> {
  await delay();

  const exists = existingBooks.some((book) => book.id === id);
  if (!exists) {
    throw new Error("Book not found. It may have already been removed.");
  }

  return id;
}

// Lending an available book to a borrower
export async function borrowBook(
  id: string,
  borrowData: BorrowFormData,
  existingBooks: Book[],
): Promise<Book> {
  await delay();

  const target = existingBooks.find((book) => book.id === id);
  if (!target) {
    throw new Error("Book not found.");
  }

  if (target.status === "borrowed") {
    throw new Error(
      "This book is currently borrowed and cannot be lent again.",
    );
  }

  return {
    ...target,
    status: "borrowed",
    borrowerName: borrowData.borrowerName.trim(),
    dueDate: borrowData.dueDate,
  };
}

// Returning a borrowed book to the catalog
export async function returnBook(
  id: string,
  existingBooks: Book[],
): Promise<Book> {
  await delay();

  const target = existingBooks.find((book) => book.id === id);
  if (!target) {
    throw new Error("Book not found.");
  }

  if (target.status === "available") {
    throw new Error("This book is already marked as available.");
  }

  return {
    ...target,
    status: "available",
    borrowerName: null,
    dueDate: null,
  };
}
