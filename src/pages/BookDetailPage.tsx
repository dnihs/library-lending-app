import { useState, type FormEvent } from "react";
import { Badge, Button, Card, Col, Form, Modal, Row } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";
import FormField from "../components/FormField";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import { useAuthStore } from "../store/useAuthStore";
import { useBookStore } from "../store/useBookStore";
import { useToastStore } from "../store/useToastStore";
import type { BorrowFormData } from "../types/book";
import { resolveAssetUrl } from "../utils/assetUrl";
import {
    getLocalIsoDate,
    hasFormErrors,
    validateBorrowForm,
} from "../utils/validation";

// Dynamic detail view for /books/:id with librarian actions
export default function BookDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const books = useBookStore((state) => state.books);
    const isLoading = useBookStore((state) => state.isLoading);
    const hasLoaded = useBookStore((state) => state.hasLoaded);
    const fetchError = useBookStore((state) => state.fetchError);
    const fetchBooks = useBookStore((state) => state.fetchBooks);
    const removeBook = useBookStore((state) => state.removeBook);
    const lendBook = useBookStore((state) => state.lendBook);
    const returnBorrowedBook = useBookStore((state) => state.returnBorrowedBook);

    const session = useAuthStore((state) => state.session);
    const showToast = useToastStore((state) => state.showToast);

    // Local UI state for modals, per-operation errors, and borrow form
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [showBorrowModal, setShowBorrowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);
    const [minDueDate, setMinDueDate] = useState("");
    const [borrowForm, setBorrowForm] = useState<BorrowFormData>({
        borrowerName: "",
        dueDate: "",
    });
    const [borrowTouched, setBorrowTouched] = useState<
        Partial<Record<keyof BorrowFormData, boolean>>
    >({});
    const [borrowSubmitAttempted, setBorrowSubmitAttempted] = useState(false);

    const book = books.find((item) => item.id === id);
    const borrowErrors = validateBorrowForm(borrowForm, minDueDate || undefined);
    const isBorrowValid = !hasFormErrors(borrowErrors);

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
                description="We could not find a book matching that ID in the catalog."
                actionLabel="Back to Catalog"
                actionTo="/books"
            />
        );
    }

    const openBorrowModal = () => {
        const today = getLocalIsoDate();
        setMinDueDate(today);
        setBorrowForm({
            borrowerName: "",
            dueDate: getLocalIsoDate(14),
        });
        setBorrowTouched({});
        setBorrowSubmitAttempted(false);
        setActionError(null);
        setShowBorrowModal(true);
    };

    const handleDeleteConfirm = async () => {
        setIsSubmitting(true);
        setActionError(null);
        try {
            await removeBook(book.id);
            setShowDeleteModal(false);
            showToast(`Deleted "${book.title}" from the catalog.`, "info");
            navigate("/books");
        } catch (error) {
            setActionError(
                error instanceof Error ? error.message : "Failed to delete book.",
            );
            setShowDeleteModal(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReturnConfirm = async () => {
        setIsSubmitting(true);
        setActionError(null);
        try {
            await returnBorrowedBook(book.id);
            setShowReturnModal(false);
            showToast(`Marked "${book.title}" as available.`, "success");
        } catch (error) {
            setActionError(
                error instanceof Error ? error.message : "Failed to return book.",
            );
            setShowReturnModal(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBorrowSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setBorrowSubmitAttempted(true);
        if (!isBorrowValid) return;

        setIsSubmitting(true);
        setActionError(null);
        try {
            const updated = await lendBook(book.id, borrowForm);
            setShowBorrowModal(false);
            showToast(
                `Lent "${updated.title}" to ${updated.borrowerName}.`,
                "success",
            );
        } catch (error) {
            setActionError(
                error instanceof Error ? error.message : "Failed to lend book.",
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

            {actionError && (
                <ErrorBanner
                    message={actionError}
                    onDismiss={() => setActionError(null)}
                />
            )}

            <Card as="article" className="shadow-sm">
                <Card.Body className="p-4">
                    <Row className="g-4">
                        <Col xs={12} md={4} className="text-center">
                            <div className="bg-light rounded p-4 border">
                                <img
                                    src={resolveAssetUrl(book.coverImage)}
                                    alt={`Cover illustration for ${book.title} by ${book.author}`}
                                    width={180}
                                    height={240}
                                    className="img-fluid rounded"
                                />
                            </div>
                        </Col>

                        <Col xs={12} md={8}>
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                                <Badge bg="light" text="dark" className="border">
                                    {book.genre}
                                </Badge>
                                <StatusBadge status={book.status} />
                            </div>

                            <h1 className="h2 mb-1">{book.title}</h1>
                            <p className="text-muted mb-3">
                                By <strong>{book.author}</strong> &middot; Published{" "}
                                {book.publishedYear}
                            </p>

                            <dl className="row small mb-3">
                                <dt className="col-sm-3 text-muted">ISBN</dt>
                                <dd className="col-sm-9">{book.isbn}</dd>
                                <dt className="col-sm-3 text-muted">Status</dt>
                                <dd className="col-sm-9 text-capitalize">{book.status}</dd>
                            </dl>

                            <h2 className="h6 text-uppercase text-muted">Description</h2>
                            <p className="mb-4">{book.description}</p>

                            {book.status === "borrowed" && (
                                <div className="bg-light border rounded p-3 mb-4">
                                    <h2 className="h6 mb-2">Current Loan Details</h2>
                                    <p className="mb-1 small">
                                        <strong>Borrower:</strong> {book.borrowerName}
                                    </p>
                                    <p className="mb-0 small">
                                        <strong>Due Date:</strong> {book.dueDate}
                                    </p>
                                </div>
                            )}

                            {session ? (
                                <div className="d-flex flex-wrap gap-2">
                                    {book.status === "available" ? (
                                        <Button variant="primary" onClick={openBorrowModal}>
                                            Lend Book
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="success"
                                            onClick={() => setShowReturnModal(true)}
                                        >
                                            Return Book
                                        </Button>
                                    )}

                                    <Link
                                        to={`/books/${book.id}/edit`}
                                        className="btn btn-outline-secondary"
                                    >
                                        Edit Book
                                    </Link>

                                    <Button
                                        variant="outline-danger"
                                        onClick={() => setShowDeleteModal(true)}
                                    >
                                        Delete Book
                                    </Button>
                                </div>
                            ) : (
                                <p className="small text-muted mb-0">
                                    <Link to="/login">Sign in as a librarian</Link> to lend,
                                    return, edit, or delete this book.
                                </p>
                            )}
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            <ConfirmModal
                show={showDeleteModal}
                title="Delete Book"
                body={`Are you sure you want to remove "${book.title}" from the catalog? This action cannot be undone during this session.`}
                confirmLabel="Delete Book"
                confirmVariant="danger"
                onConfirm={() => void handleDeleteConfirm()}
                onCancel={() => setShowDeleteModal(false)}
                isLoading={isSubmitting}
            />

            <ConfirmModal
                show={showReturnModal}
                title="Return Book"
                body={`Mark "${book.title}" as returned by ${book.borrowerName ?? "the borrower"}?`}
                confirmLabel="Confirm Return"
                confirmVariant="success"
                onConfirm={() => void handleReturnConfirm()}
                onCancel={() => setShowReturnModal(false)}
                isLoading={isSubmitting}
            />

            <Modal
                show={showBorrowModal}
                onHide={() => setShowBorrowModal(false)}
                centered
            >
                <Form onSubmit={(event) => void handleBorrowSubmit(event)} noValidate>
                    <Modal.Header closeButton>
                        <Modal.Title as="h2" className="h5">
                            Lend &ldquo;{book.title}&rdquo;
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <FormField
                            id="borrow-name"
                            label="Borrower Name"
                            value={borrowForm.borrowerName}
                            onChange={(value) => {
                                setBorrowForm((prev) => ({ ...prev, borrowerName: value }));
                                setBorrowTouched((prev) => ({ ...prev, borrowerName: true }));
                            }}
                            onBlur={() =>
                                setBorrowTouched((prev) => ({ ...prev, borrowerName: true }))
                            }
                            error={
                                borrowTouched.borrowerName || borrowSubmitAttempted
                                    ? borrowErrors.borrowerName
                                    : undefined
                            }
                            placeholder="e.g. Priya Sharma"
                            required
                            disabled={isSubmitting}
                        />

                        <FormField
                            id="borrow-due-date"
                            label="Due Date"
                            type="date"
                            value={borrowForm.dueDate}
                            onChange={(value) => {
                                setBorrowForm((prev) => ({ ...prev, dueDate: value }));
                                setBorrowTouched((prev) => ({ ...prev, dueDate: true }));
                            }}
                            onBlur={() =>
                                setBorrowTouched((prev) => ({ ...prev, dueDate: true }))
                            }
                            error={
                                borrowTouched.dueDate || borrowSubmitAttempted
                                    ? borrowErrors.dueDate
                                    : undefined
                            }
                            min={minDueDate}
                            required
                            disabled={isSubmitting}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={() => setShowBorrowModal(false)}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={!isBorrowValid || isSubmitting}
                        >
                            {isSubmitting ? "Saving..." : "Confirm Loan"}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </section>
    );
}
