import { Badge } from "react-bootstrap";
import type { BookStatus } from "../types/book";

interface StatusBadgeProps {
    status: BookStatus;
}

// Availability badge reused in cards, details and loans
export default function StatusBadge({ status }: StatusBadgeProps) {
    if (status === "available") {
        return <Badge bg="success">Available</Badge>;
    }

    return (
        <Badge bg="warning" text="dark">
            Borrowed
        </Badge>
    );
}
