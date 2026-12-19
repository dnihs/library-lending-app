import { Card, Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import BookCard from "../components/BookCard";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";
import LoadingSpinner from "../components/LoadingSpinner";
import { useAuthStore } from "../store/useAuthStore";
import { useBookStore } from "../store/useBookStore";

// Landing page with library overview, stats and featured books
export default function HomePage() {
    const books = useBookStore((state) => state.books);
    const isLoading = useBookStore((state) => state.isLoading);
    const fetchError = useBookStore((state) => state.fetchError);
    const fetchBooks = useBookStore((state) => state.fetchBooks);
    const session = useAuthStore((state) => state.session);

    const totalCount = books.length;
    const availableCount = books.filter(
        (book) => book.status === "available",
    ).length;
    const borrowedCount = totalCount - availableCount;
    const featuredBooks = books.slice(0, 3);

    return (
        <>
            <section className="bg-white border rounded-3 p-4 p-md-5 mb-4 shadow-sm">
                <h1 className="display-6 fw-bold mb-3">Library Book Lending Desk</h1>
                <p className="lead text-secondary mb-4">
                    Browse the public library catalog, check real-time book availability,
                    and sign in as a librarian to manage inventory and active loans.
                </p>
                <div className="d-flex flex-wrap gap-2">
                    <Link to="/books" className="btn btn-primary">
                        Browse Catalog
                    </Link>
                    {session ? (
                        <Link to="/loans" className="btn btn-outline-secondary">
                            View Active Loans
                        </Link>
                    ) : (
                        <Link to="/login" className="btn btn-outline-secondary">
                            Librarian Login
                        </Link>
                    )}
                </div>
            </section>

            <section aria-label="Library statistics" className="mb-4">
                <h2 className="h4 mb-3">Catalog Overview</h2>
                <Row xs={1} sm={3} className="g-3">
                    <Col>
                        <Card className="text-center shadow-sm h-100">
                            <Card.Body>
                                <p className="text-muted small mb-1">Total Books</p>
                                <p className="display-6 fw-bold mb-0">{totalCount}</p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col>
                        <Card className="text-center shadow-sm h-100">
                            <Card.Body>
                                <p className="text-muted small mb-1">Available Now</p>
                                <p className="display-6 fw-bold text-success mb-0">
                                    {availableCount}
                                </p>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col>
                        <Card className="text-center shadow-sm h-100">
                            <Card.Body>
                                <p className="text-muted small mb-1">Currently Borrowed</p>
                                <p className="display-6 fw-bold text-primary mb-0">
                                    {borrowedCount}
                                </p>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </section>

            <section aria-label="Featured books">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <h2 className="h4 mb-0">Featured Books</h2>
                    <Link to="/books" className="btn btn-link p-0">
                        View full catalog
                    </Link>
                </div>

                {/* Show loading, error, empty or featured books. */}
                {isLoading && books.length === 0 ? (
                    <LoadingSpinner label="Loading library catalog..." />
                ) : fetchError ? (
                    <ErrorBanner message={fetchError} onRetry={() => void fetchBooks()} />
                ) : featuredBooks.length === 0 ? (
                    <EmptyState
                        title="No books available"
                        description="The library catalog is currently empty."
                    />
                ) : (
                    <Row xs={1} md={2} lg={3} className="g-4">
                        {featuredBooks.map((book) => (
                            <Col key={book.id}>
                                <BookCard book={book} />
                            </Col>
                        ))}
                    </Row>
                )}
            </section>
        </>
    );
}
