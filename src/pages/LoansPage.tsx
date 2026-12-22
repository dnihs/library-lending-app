import { useState } from "react";
import { Button, Card, Stack, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import EmptyState from "../components/EmptyState";
import ErrorBanner from "../components/ErrorBanner";
import LoadingSpinner from "../components/LoadingSpinner";
import StatusBadge from "../components/StatusBadge";
import { useBookStore } from "../store/useBookStore";
import { useToastStore } from "../store/useToastStore";
import type { Book } from "../types/book";

// Protected librarian view that list currently borrowed books
export default function LoansPage() {
  const books = useBookStore((state) => state.books);
  const isLoading = useBookStore((state) => state.isLoading);
  const fetchError = useBookStore((state) => state.fetchError);
  const fetchBooks = useBookStore((state) => state.fetchBooks);
  const returnBorrowedBook = useBookStore((state) => state.returnBorrowedBook);
  const showToast = useToastStore((state) => state.showToast);

  const [returnTarget, setReturnTarget] = useState<Book | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const borrowedBooks = books.filter((book) => book.status === "borrowed");

  // Return selected book using Zustand store and clear modal
  const handleReturnConfirm = async () => {
    if (!returnTarget) return;
    setIsSubmitting(true);
    setActionError(null);
    try {
      await returnBorrowedBook(returnTarget.id);
      showToast(`Marked "${returnTarget.title}" as available.`, "success");
      setReturnTarget(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Failed to return book.",
      );
      setReturnTarget(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h1 className="h2 mb-1">Active Loans</h1>
          <p className="text-muted small mb-0">
            {borrowedBooks.length} book{borrowedBooks.length === 1 ? "" : "s"}{" "}
            currently checked out
          </p>
        </div>

        <Link to="/books" className="btn btn-outline-primary btn-sm">
          Browse Catalog
        </Link>
      </div>

      {actionError && (
        <ErrorBanner
          message={actionError}
          onDismiss={() => setActionError(null)}
        />
      )}

      {isLoading && books.length === 0 ? (
        <LoadingSpinner label="Loading active loans..." />
      ) : fetchError ? (
        <ErrorBanner message={fetchError} onRetry={() => void fetchBooks()} />
      ) : borrowedBooks.length === 0 ? (
        <EmptyState
          title="No active loans"
          description="All books in the catalog are currently available on the shelf."
          actionLabel="Browse Catalog"
          actionTo="/books"
        />
      ) : (
        <>
          {/* Laptop / tablet view */}
          <div className="d-none d-md-block">
            <Table
              responsive
              hover
              className="bg-white border align-middle mb-0"
            >
              <thead className="table-light">
                <tr>
                  <th scope="col">Book</th>
                  <th scope="col">Borrower</th>
                  <th scope="col">Due Date</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-end">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {borrowedBooks.map((book) => (
                  <tr key={book.id}>
                    <td>
                      <Link
                        to={`/books/${book.id}`}
                        className="fw-semibold text-decoration-none"
                      >
                        {book.title}
                      </Link>
                      <div className="small text-muted">{book.author}</div>
                    </td>
                    <td>{book.borrowerName}</td>
                    <td>{book.dueDate}</td>
                    <td>
                      <StatusBadge status={book.status} />
                    </td>
                    <td className="text-end">
                      <Button
                        variant="outline-success"
                        size="sm"
                        onClick={() => setReturnTarget(book)}
                      >
                        Return Book
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {/* Mobile view*/}
          <Stack gap={3} className="d-md-none">
            {borrowedBooks.map((book) => (
              <Card key={book.id} as="article" className="shadow-sm">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <Link
                      to={`/books/${book.id}`}
                      className="fw-semibold text-decoration-none"
                    >
                      {book.title}
                    </Link>
                    <StatusBadge status={book.status} />
                  </div>
                  <p className="small text-muted mb-2">{book.author}</p>
                  <p className="small mb-1">
                    <strong>Borrower:</strong> {book.borrowerName}
                  </p>
                  <p className="small mb-3">
                    <strong>Due Date:</strong> {book.dueDate}
                  </p>
                  <Button
                    variant="outline-success"
                    size="sm"
                    onClick={() => setReturnTarget(book)}
                  >
                    Return Book
                  </Button>
                </Card.Body>
              </Card>
            ))}
          </Stack>
        </>
      )}

      <ConfirmModal
        show={returnTarget !== null}
        title="Return Book"
        body={
          returnTarget
            ? `Mark "${returnTarget.title}" as returned by ${returnTarget.borrowerName ?? "the borrower"}?`
            : ""
        }
        confirmLabel="Confirm Return"
        confirmVariant="success"
        onConfirm={() => void handleReturnConfirm()}
        onCancel={() => setReturnTarget(null)}
        isLoading={isSubmitting}
      />
    </section>
  );
}
