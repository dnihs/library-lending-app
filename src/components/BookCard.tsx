import { Badge, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import type { Book } from "../types/book";
import { resolveAssetUrl } from "../utils/assetUrl";
import StatusBadge from "./StatusBadge";

interface BookCardProps {
  book: Book;
}

// Catalog card displayed on HomePage and BooksPage
export default function BookCard({ book }: BookCardProps) {
  return (
    <Card as="article" className="h-100 shadow-sm">
      <div className="bg-light text-center p-3 border-bottom">
        <img
          src={resolveAssetUrl(book.coverImage)}
          alt={`Cover illustration for ${book.title} by ${book.author}`}
          width={120}
          height={160}
          className="img-fluid rounded"
          style={{ maxHeight: "160px", width: "auto" }}
        />
      </div>

      <Card.Body className="d-flex flex-column">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
          <Badge bg="light" text="dark" className="border">
            {book.genre}
          </Badge>
          <StatusBadge status={book.status} />
        </div>

        <Card.Title as="h3" className="h5 mb-1">
          {book.title}
        </Card.Title>
        <Card.Subtitle className="text-muted small mb-2">
          {book.author} &middot; {book.publishedYear}
        </Card.Subtitle>

        <Card.Text className="small text-secondary flex-grow-1">
          {book.description.length > 110
            ? `${book.description.slice(0, 107)}...`
            : book.description}
        </Card.Text>

        <Link
          to={`/books/${book.id}`}
          className="btn btn-outline-primary btn-sm mt-2 align-self-start"
        >
          View Details
        </Link>
      </Card.Body>
    </Card>
  );
}
