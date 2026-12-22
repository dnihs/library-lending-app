import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import BooksPage from "../pages/BooksPage";
import { useAuthStore } from "../store/useAuthStore";
import { useBookStore } from "../store/useBookStore";
import type { Book } from "../types/book";

// Use two sample books with different titles and statuses to test the catalog UI
const mockBooks: Book[] = [
    {
        id: "1",
        title: "Clean Code",
        author: "Robert C. Martin",
        isbn: "978-0132350884",
        genre: "Computer Science",
        publishedYear: 2008,
        description:
            "A practical handbook of agile software craftsmanship and refactoring.",
        coverImage: "images/book-cover-default.svg",
        status: "available",
        borrowerName: null,
        dueDate: null,
    },
    {
        id: "2",
        title: "Project Hail Mary",
        author: "Andy Weir",
        isbn: "978-0593135204",
        genre: "Fiction",
        publishedYear: 2021,
        description:
            "A lone astronaut wakes up far from Earth and must solve an interstellar crisis.",
        coverImage: "images/book-cover-default.svg",
        status: "borrowed",
        borrowerName: "Liam O’Connor",
        dueDate: "2026-12-30",
    },
];

// Reset the stores with a loaded catalog for each test
beforeEach(() => {
    useAuthStore.setState({ session: null });
    useBookStore.setState({
        books: mockBooks,
        isLoading: false,
        hasLoaded: true,
        fetchError: null,
    });
});

describe("BooksPage", () => {
    it("shows loading spinner while catalog is loading", () => {
        useBookStore.setState({ books: [], isLoading: true, hasLoaded: false });

        render(
            <MemoryRouter>
                <BooksPage />
            </MemoryRouter>,
        );

        expect(screen.getByRole("status")).toHaveTextContent("Loading books...");
    });

    it("filters books by search query and resets from empty state", async () => {
        const user = userEvent.setup();

        render(
            <MemoryRouter>
                <BooksPage />
            </MemoryRouter>,
        );

        expect(screen.getByText("Clean Code")).toBeInTheDocument();
        expect(screen.getByText("Project Hail Mary")).toBeInTheDocument();

        // Search for one of the books.
        const searchInput = screen.getByLabelText("Search");
        await user.type(searchInput, "Hail Mary");

        expect(screen.queryByText("Clean Code")).not.toBeInTheDocument();
        expect(screen.getByText("Project Hail Mary")).toBeInTheDocument();

        // Search for a missing book and then reset the filters
        await user.clear(searchInput);
        await user.type(searchInput, "nonexistent-book-xyz");

        expect(screen.getByText("No matching books found")).toBeInTheDocument();

        // Check both filter bar and EmptyState render "Reset Filters" button
        const resetButtons = screen.getAllByRole("button", {
            name: "Reset Filters",
        });
        await user.click(resetButtons[0]);

        expect(screen.getByText("Clean Code")).toBeInTheDocument();
        expect(screen.getByText("Project Hail Mary")).toBeInTheDocument();
    });
});
