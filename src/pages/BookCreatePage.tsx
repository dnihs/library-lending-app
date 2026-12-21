import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BookForm from "../components/BookForm";
import { useBookStore } from "../store/useBookStore";
import { useToastStore } from "../store/useToastStore";
import type { BookFormData } from "../types/book";

// Protected page for adding a new book to the catalog
export default function BookCreatePage() {
    const addBook = useBookStore((state) => state.addBook);
    const showToast = useToastStore((state) => state.showToast);
    const navigate = useNavigate();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const handleCreate = async (formData: BookFormData) => {
        setIsSubmitting(true);
        setSubmitError(null);
        try {
            const created = await addBook(formData);
            showToast(`Added "${created.title}" to the catalog.`, "success");
            navigate(`/books/${created.id}`);
        } catch (error) {
            setSubmitError(
                error instanceof Error ? error.message : "Failed to create book.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section>
            <div className="mb-3">
                <Link to="/books" className="btn btn-outline-secondary btn-sm">
                    &larr; Back to Catalog
                </Link>
            </div>

            <h1 className="h2 mb-3">Add New Book</h1>

            <BookForm
                onSubmit={handleCreate}
                submitLabel="Add Book"
                cancelTo="/books"
                isSubmitting={isSubmitting}
                submitError={submitError}
                onDismissError={() => setSubmitError(null)}
            />
        </section>
    );
}
