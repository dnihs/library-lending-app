import { Button, Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import BookCard from "../components/BookCard";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";
import FormField, { type SelectOption } from "../components/FormField";
import LoadingSpinner from "../components/LoadingSpinner";
import { type SortOption, useBookFilters } from "../hooks/useBookFilters";
import { useAuthStore } from "../store/useAuthStore";
import { useBookStore } from "../store/useBookStore";
import { BOOK_GENRES } from "../types/book";

const GENRE_OPTIONS: SelectOption[] = [
    { label: "All Genres", value: "all" },
    ...BOOK_GENRES.map((genre) => ({ label: genre, value: genre })),
];

const STATUS_OPTIONS: SelectOption[] = [
    { label: "All Statuses", value: "all" },
    { label: "Available", value: "available" },
    { label: "Borrowed", value: "borrowed" },
];

const SORT_OPTIONS: SelectOption[] = [
    { label: "Title (A–Z)", value: "title-asc" },
    { label: "Title (Z–A)", value: "title-desc" },
    { label: "Year (Newest First)", value: "year-desc" },
    { label: "Year (Oldest First)", value: "year-asc" },
];

// Public book catalog with search, filtering and sort
export default function BooksPage() {
    const books = useBookStore((state) => state.books);
    const isLoading = useBookStore((state) => state.isLoading);
    const fetchError = useBookStore((state) => state.fetchError);
    const fetchBooks = useBookStore((state) => state.fetchBooks);
    const session = useAuthStore((state) => state.session);

    const {
        searchQuery,
        setSearchQuery,
        selectedGenre,
        setSelectedGenre,
        selectedStatus,
        setSelectedStatus,
        sortBy,
        setSortBy,
        filteredBooks,
        hasActiveFilters,
        resetFilters,
    } = useBookFilters(books);

    return (
        <section>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h1 className="h2 mb-1">Book Catalog</h1>
                    <p className="text-muted small mb-0">
                        Showing {filteredBooks.length} of {books.length} books
                    </p>
                </div>

                {session && (
                    <Link to="/books/new" className="btn btn-primary">
                        + Add Book
                    </Link>
                )}
            </div>

            <section
                aria-label="Filter catalog"
                className="bg-white border rounded-3 p-3 mb-4 shadow-sm"
            >
                <Row className="g-3 align-items-end">
                    <Col xs={12} md={4}>
                        <FormField
                            id="catalog-search"
                            label="Search"
                            type="search"
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder="Title, author, or ISBN..."
                            className="mb-0"
                        />
                    </Col>

                    <Col xs={12} sm={4} md={3}>
                        <FormField
                            id="catalog-genre"
                            label="Genre"
                            as="select"
                            value={selectedGenre}
                            onChange={setSelectedGenre}
                            options={GENRE_OPTIONS}
                            className="mb-0"
                        />
                    </Col>

                    <Col xs={12} sm={4} md={2}>
                        <FormField
                            id="catalog-status"
                            label="Status"
                            as="select"
                            value={selectedStatus}
                            onChange={setSelectedStatus}
                            options={STATUS_OPTIONS}
                            className="mb-0"
                        />
                    </Col>

                    <Col xs={12} sm={4} md={3}>
                        <FormField
                            id="catalog-sort"
                            label="Sort By"
                            as="select"
                            value={sortBy}
                            onChange={(value) => setSortBy(value as SortOption)}
                            options={SORT_OPTIONS}
                            className="mb-0"
                        />
                    </Col>
                </Row>

                {hasActiveFilters && (
                    <div className="mt-3">
                        <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={resetFilters}
                        >
                            Reset Filters
                        </Button>
                    </div>
                )}
            </section>

            {/* Show loading, errors, empty results or matching books. */}
            {isLoading && books.length === 0 ? (
                <LoadingSpinner label="Loading books..." />
            ) : fetchError ? (
                <ErrorBanner message={fetchError} onRetry={() => void fetchBooks()} />
            ) : filteredBooks.length === 0 ? (
                <EmptyState
                    title="No matching books found"
                    description={
                        hasActiveFilters
                            ? "Try adjusting or clearing your search and filter criteria."
                            : "No books are currently in the catalog."
                    }
                    actionLabel={hasActiveFilters ? "Reset Filters" : undefined}
                    onAction={hasActiveFilters ? resetFilters : undefined}
                />
            ) : (
                <Row xs={1} md={2} lg={3} className="g-4">
                    {filteredBooks.map((book) => (
                        <Col key={book.id}>
                            <BookCard book={book} />
                        </Col>
                    ))}
                </Row>
            )}
        </section>
    );
}
