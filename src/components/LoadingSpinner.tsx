import { Spinner } from "react-bootstrap";

interface LoadingSpinnerProps {
    label?: string;
}

// Loading indicator for async catalog and detail views
export default function LoadingSpinner({
    label = "Loading...",
}: LoadingSpinnerProps) {
    return (
        <div
            className="d-flex flex-column align-items-center justify-content-center py-5"
            role="status"
            aria-live="polite"
        >
            <Spinner animation="border" variant="primary" aria-hidden="true" />
            <span className="mt-2 text-muted">{label}</span>
        </div>
    );
}
