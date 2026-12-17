import { Button } from "react-bootstrap";
import { Link } from "react-router-dom";

interface EmptyStateProps {
    title: string;
    description: string;
    actionLabel?: string;
    actionTo?: string;
    onAction?: () => void;
}

// Fallback for empty lists, zero search matches and invalid book IDs
export default function EmptyState({
    title,
    description,
    actionLabel,
    actionTo,
    onAction,
}: EmptyStateProps) {
    return (
        <div className="text-center py-5 px-3 bg-white border rounded-3">
            <h2 className="h5 mb-2">{title}</h2>
            <p className="text-muted mb-3">{description}</p>
            {actionLabel && actionTo && (
                <Link to={actionTo} className="btn btn-primary">
                    {actionLabel}
                </Link>
            )}
            {actionLabel && !actionTo && onAction && (
                <Button variant="primary" onClick={onAction}>
                    {actionLabel}
                </Button>
            )}
        </div>
    );
}
