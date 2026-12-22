import { afterEach, describe, expect, it, vi } from "vitest";
import { createBook, fetchBooks } from "../services/bookService";
import type { Book } from "../types/book";

// Sample book used by the service tests
const sampleBook: Book = {
  id: "1",
  title: "Clean Code",
  author: "Robert C. Martin",
  isbn: "978-0132350884",
  genre: "Computer Science",
  publishedYear: 2008,
  description:
    "A handbook of agile software craftsmanship covering naming, testing, and refactoring.",
  coverImage: "images/book-cover-default.svg",
  status: "available",
  borrowerName: null,
  dueDate: null,
};

// Clean up mock fetch calls and spies after each test
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("bookService", () => {
  it("fetches and returns books when HTTP response is OK", async () => {
    // Mock fetch so the test does not need a real network request
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => [sampleBook],
      }),
    );

    const result = await fetchBooks();
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Clean Code");
  });

  it("throws a descriptive error when HTTP response fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      }),
    );

    await expect(fetchBooks()).rejects.toThrow("HTTP 404");
  });

  it("throws an error when JSON payload is not an array", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ invalid: true }),
      }),
    );

    await expect(fetchBooks()).rejects.toThrow("Invalid catalog data format");
  });

  it("rejects creating a book with a duplicate ISBN", async () => {
    // ISBN formatting is ignored when checking for duplicates
    await expect(
      createBook(
        {
          title: "Duplicate Book",
          author: "Some Author",
          isbn: "9780132350884", // Same ISBN without hyphen
          genre: "Computer Science",
          publishedYear: "2020",
          description: "A test book sharing an existing ISBN in the catalog.",
        },
        [sampleBook],
      ),
    ).rejects.toThrow("ISBN already exists");
  });
});
