import type { LoginCredentials, LoginFormErrors } from "../types/auth";
import type {
  BookFormData,
  BookFormErrors,
  BorrowFormData,
  BorrowFormErrors,
} from "../types/book";

// Returns a local calendar date in YYYY-MM-DD (optionally offset by days)
export function getLocalIsoDate(offsetDays: number = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Check whether an errors object contain any validation messages
export function hasFormErrors<T extends Record<string, string | undefined>>(
  errors: T,
): boolean {
  return Object.values(errors).some((message) => Boolean(message));
}

// Validates ISBN-10 or ISBN-13 format ignoring hyphens and spaces
function isValidIsbn(isbn: string): boolean {
  const cleaned = isbn.replace(/[-\s]/g, "").toUpperCase();
  const isIsbn10 = /^\d{9}[\dX]$/.test(cleaned);
  const isIsbn13 = /^(978|979)\d{10}$/.test(cleaned);
  return isIsbn10 || isIsbn13;
}

// Validate BookFormData against 5 rules (title, author, ISBN, year, description)
export function validateBookForm(data: BookFormData): BookFormErrors {
  const errors: BookFormErrors = {};
  const title = data.title.trim();
  const author = data.author.trim();
  const isbn = data.isbn.trim();
  const yearText = data.publishedYear.trim();
  const description = data.description.trim();
  const currentYear = new Date().getFullYear();

  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length < 2 || title.length > 120) {
    errors.title = "Title must be between 2 and 120 characters.";
  }

  if (!author) {
    errors.author = "Author is required.";
  } else if (author.length < 2 || author.length > 80) {
    errors.author = "Author must be between 2 and 80 characters.";
  }

  if (!isbn) {
    errors.isbn = "ISBN is required.";
  } else if (!isValidIsbn(isbn)) {
    errors.isbn = "Enter a valid ISBN-10 or ISBN-13 (e.g. 978-0132350884).";
  }

  if (!yearText) {
    errors.publishedYear = "Published year is required.";
  } else if (!/^\d{4}$/.test(yearText)) {
    errors.publishedYear = "Enter a 4-digit publication year.";
  } else {
    const year = Number.parseInt(yearText, 10);
    if (year < 1450 || year > currentYear) {
      errors.publishedYear = `Year must be between 1450 and ${currentYear}.`;
    }
  }

  if (!description) {
    errors.description = "Description is required.";
  } else if (description.length < 15 || description.length > 500) {
    errors.description = "Description must be between 15 and 500 characters.";
  }

  return errors;
}

// Validates librarian login form inputs
export function validateLoginForm(data: LoginCredentials): LoginFormErrors {
  const errors: LoginFormErrors = {};

  if (!data.username.trim()) {
    errors.username = "Username is required.";
  } else if (data.username.trim().length < 3) {
    errors.username = "Username must be at least 3 characters.";
  }

  if (!data.password) {
    errors.password = "Password is required.";
  } else if (data.password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  return errors;
}

// Validates Borrow Book modal inputs (borrower name and due date)
export function validateBorrowForm(
  data: BorrowFormData,
  todayIso: string = getLocalIsoDate(),
): BorrowFormErrors {
  const errors: BorrowFormErrors = {};
  const borrowerName = data.borrowerName.trim();

  if (!borrowerName) {
    errors.borrowerName = "Borrower name is required.";
  } else if (borrowerName.length < 2 || borrowerName.length > 80) {
    errors.borrowerName = "Borrower name must be between 2 and 80 characters.";
  }

  if (!data.dueDate) {
    errors.dueDate = "Due date is required.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate)) {
    errors.dueDate = "Enter a valid due date.";
  } else if (data.dueDate < todayIso) {
    errors.dueDate = "Due date must be today or in the future.";
  }

  return errors;
}
