import { describe, expect, it } from "vitest";
import type { BookFormData } from "../types/book";
import {
  hasFormErrors,
  validateBookForm,
  validateBorrowForm,
  validateLoginForm,
} from "../utils/validation";

// Reusable valid book data for the validation tests.
const validBookData: BookFormData = {
  title: "Clean Architecture",
  author: "Robert C. Martin",
  isbn: "978-0134494166",
  genre: "Computer Science",
  publishedYear: "2017",
  description:
    "A practical guide to software structure, boundaries, and maintainable architecture.",
};

describe("validation helpers", () => {
  it("accepts valid book form data with zero errors", () => {
    const errors = validateBookForm(validBookData);
    expect(hasFormErrors(errors)).toBe(false);
  });

  it("flags all five book validation rules when invalid", () => {
    const errors = validateBookForm({
      title: "A",
      author: "",
      isbn: "12345",
      publishedYear: "1300",
      genre: "Fiction",
      description: "Too short",
    });

    expect(errors.title).toBeDefined();
    expect(errors.author).toBeDefined();
    expect(errors.isbn).toBeDefined();
    expect(errors.publishedYear).toBeDefined();
    expect(errors.description).toBeDefined();
  });

  it("validates login credentials", () => {
    const invalidErrors = validateLoginForm({
      username: "ab",
      password: "123",
    });
    expect(invalidErrors.username).toBeDefined();
    expect(invalidErrors.password).toBeDefined();

    const validErrors = validateLoginForm({
      username: "librarian@library.demo",
      password: "library2026",
    });
    expect(hasFormErrors(validErrors)).toBe(false);
  });

  it("validates borrow form borrower name and due date", () => {
    // Use a fixed "today" date so the test produces the same result every time.
    const pastErrors = validateBorrowForm(
      { borrowerName: "A", dueDate: "2026-12-01" },
      "2026-12-20",
    );
    expect(pastErrors.borrowerName).toBeDefined();
    expect(pastErrors.dueDate).toBeDefined();

    const validErrors = validateBorrowForm(
      { borrowerName: "Priya Sharma", dueDate: "2026-12-30" },
      "2026-12-20",
    );
    expect(hasFormErrors(validErrors)).toBe(false);
  });
});
