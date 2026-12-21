import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BookForm from "../components/BookForm";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";
import LoadingSpinner from "../components/LoadingSpinner";
import { useBookStore } from "../store/useBookStore";
import { useToastStore } from "../store/useToastStore";
import type { BookFormData } from "../types/book";

// Protected page for editing an existing book with filled form fields
export default function BookEditPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const books = useBookStore((state) => state.books);
    const isLoading = useBookStore((state) => state.isLoading);
    const hasLoaded = useBookStore((state) => state.hasLoaded);
    const fetchError = useBookStore((state) => state.fetchError);
    const fetchBooks = useBookStore((state) => state.fetchBooks);
    const editBook = useBookStore((state) => state.editBook);
    const showToast = useToastStore((state) => state.showToast);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const book = books.find((item) => item.id === id);

    if (isLoading && !hasLoaded) {
        return <LoadingSpinner label="Loading book details..." />;
    }

    if (fetchError && books.length === 0) {
        return (
            <ErrorBanner message={fetchError} onRetry={() => void fetchBooks()} />
        );
    }

    if (!book) {
        return (
            <EmptyState
                title="Book not found"
                description="The book you are trying to edit could not be found."
                actionLabel="Back to Catalog"
                actionTo="/books"
            />
        );
    }

    const initialValues: BookFormData = {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        genre: book.genre,
        publishedYear: String(book.publishedYear),
        description: book.description,
    };

    const handleUpdate = async (formData: BookFormData) => {
        setIsSubmitting(true);
        setSubmitError(null);
        try {
            const updated = await editBook(book.id, formData);
            showToast(`Updated "${updated.title}".`, "success");
            navigate(`/books/${updated.id}`);
        } catch (error) {
            setSubmitError(
                error instanceof Error ? error.message : "Failed to update book.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section>
            <div className="mb-3">
                <Link
                    to={`/books/${book.id}`}
                    className="btn btn-outline-secondary btn-sm"
                >
                    &larr; Back to Book Details
                </Link>
            </div>

            <h1 className="h2 mb-3">Edit Book</h1>

            <BookForm
                key={book.id}
                initialValues={initialValues}
                onSubmit={handleUpdate}
                submitLabel="Save Changes"
                cancelTo={`/books/${book.id}`}
                isSubmitting={isSubmitting}
                submitError={submitError}
                onDismissError={() => setSubmitError(null)}
            />
        </section>
    );
}
