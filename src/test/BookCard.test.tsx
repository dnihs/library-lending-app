import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import BookCard from "../components/BookCard";
import type { Book } from "../types/book";

// Sample book used as props in the BookCard tests.
const baseBook: Book = {
    id: "7",
    title: "The Design of Everyday Things",
    author: "Don Norman",
    isbn: "978-0465050659",
    genre: "Design",
    publishedYear: 2013,
    description:
        "A foundational guide to human-centered design, affordances, and usability.",
    coverImage: "images/book-cover-default.svg",
    status: "available",
    borrowerName: null,
    dueDate: null,
};

describe("BookCard", () => {
    it("renders metadata, cover alt text, available badge, and detail link", () => {
        // Provide the routing context required by the card's link.
        render(
            <MemoryRouter>
                <BookCard book={baseBook} />
            </MemoryRouter>,
        );

        expect(
            screen.getByText("The Design of Everyday Things"),
        ).toBeInTheDocument();
        expect(screen.getByText(/Don Norman/)).toBeInTheDocument();
        expect(screen.getByText("Design")).toBeInTheDocument();
        expect(screen.getByText("Available")).toBeInTheDocument();
        expect(
            screen.getByAltText(
                "Cover illustration for The Design of Everyday Things by Don Norman",
            ),
        ).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "View Details" })).toHaveAttribute(
            "href",
            "/books/7",
        );
    });

    it("renders Borrowed badge when the book is lent out", () => {
        // Use a borrowed copy of the base book to test the Borrowed badge.
        render(
            <MemoryRouter>
                <BookCard
                    book={{
                        ...baseBook,
                        status: "borrowed",
                        borrowerName: "Amara Patel",
                        dueDate: "2026-12-30",
                    }}
                />
            </MemoryRouter>,
        );

        expect(screen.getByText("Borrowed")).toBeInTheDocument();
    });
});
