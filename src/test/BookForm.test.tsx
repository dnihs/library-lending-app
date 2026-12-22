import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import BookForm from "../components/BookForm";
import type { BookFormData } from "../types/book";

describe("BookForm", () => {
    it("disables submit when empty and displays inline validation errors on blur", async () => {
        // Use userEvent for the form interactions
        const user = userEvent.setup();
        const onSubmit = vi.fn().mockResolvedValue(undefined);

        render(
            <MemoryRouter>
                <BookForm
                    onSubmit={onSubmit}
                    submitLabel="Add Book"
                    cancelTo="/books"
                    isSubmitting={false}
                />
            </MemoryRouter>,
        );

        const submitButton = screen.getByRole("button", { name: "Add Book" });
        expect(submitButton).toBeDisabled();

        // Leave the empty title field to trigger its validation message
        const titleInput = screen.getByLabelText(/Title/i);
        await user.click(titleInput);
        await user.tab();

        expect(screen.getByText("Title is required.")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("pre-populates fields in edit mode and submits valid updates", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn().mockResolvedValue(undefined);
        const initialValues: BookFormData = {
            title: "Clean Code",
            author: "Robert C. Martin",
            isbn: "978-0132350884",
            genre: "Computer Science",
            publishedYear: "2008",
            description:
                "A practical handbook of agile software craftsmanship and refactoring.",
        };

        render(
            <MemoryRouter>
                <BookForm
                    initialValues={initialValues}
                    onSubmit={onSubmit}
                    submitLabel="Save Changes"
                    cancelTo="/books/1"
                    isSubmitting={false}
                />
            </MemoryRouter>,
        );

        const titleInput = screen.getByLabelText(/Title/i);
        expect(titleInput).toHaveValue("Clean Code");

        // Change the title and submit the updated form
        await user.clear(titleInput);
        await user.type(titleInput, "Clean Code (2nd Edition)");

        const submitButton = screen.getByRole("button", { name: "Save Changes" });
        expect(submitButton).toBeEnabled();
        await user.click(submitButton);

        expect(onSubmit).toHaveBeenCalledWith({
            ...initialValues,
            title: "Clean Code (2nd Edition)",
        });
    });
});
