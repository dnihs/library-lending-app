// Allowed lending states for a book
export type BookStatus = "available" | "borrowed";

// Fixed set of supported catalog genres
export type BookGenre =
  | "Computer Science"
  | "Fiction"
  | "Science"
  | "History"
  | "Biography"
  | "Design";

// List of genres used to populate <select> options
export const BOOK_GENRES: readonly BookGenre[] = [
  "Computer Science",
  "Fiction",
  "Science",
  "History",
  "Biography",
  "Design",
];

// Domain model used in books.json
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: BookGenre;
  publishedYear: number;
  description: string;
  coverImage: string; //Path of image
  status: BookStatus;
  borrowerName: string | null;
  dueDate: string | null;
}

// Form state for modifying or adding books
export interface BookFormData {
  title: string;
  author: string;
  isbn: string;
  genre: BookGenre;
  publishedYear: string;
  description: string;
}

// validation error message for BookFormData
export type BookFormErrors = Partial<Record<keyof BookFormData, string>>;

// Form state for Borrow Book
export interface BorrowFormData {
  borrowerName: string;
  dueDate: string;
}

// Validation error message for BorrowFormData
export type BorrowFormErrors = Partial<Record<keyof BorrowFormData, string>>;
