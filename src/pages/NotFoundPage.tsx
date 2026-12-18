import { Link } from "react-router-dom";

// Fallback page for unavailable routes
export default function NotFoundPage() {
    return (
        <section className="text-center py-5">
            <h1 className="display-5 fw-bold mb-3">404 - Page Not Found</h1>
            <p className="text-muted mb-4">
                The page you are looking for does not exist or may have been moved.
            </p>
            <div className="d-flex justify-content-center gap-2 flex-wrap">
                <Link to="/" className="btn btn-primary">
                    Go to Home
                </Link>
                <Link to="/books" className="btn btn-outline-secondary">
                    Browse Catalog
                </Link>
            </div>
        </section>
    );
}
