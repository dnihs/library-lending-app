import { useEffect } from "react";
import { Button, Container, Nav, Navbar } from "react-bootstrap";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useBookStore } from "../store/useBookStore";
import { useToastStore } from "../store/useToastStore";
import ToastNotice from "./ToastNotice";

// Shared Layout skip link, navbar, main outlet, refresh notice, footer, and toasts
export default function Layout() {
    const ensureBooksLoaded = useBookStore((state) => state.ensureBooksLoaded);
    const session = useAuthStore((state) => state.session);
    const checkSession = useAuthStore((state) => state.checkSession);
    const logout = useAuthStore((state) => state.logout);
    const showToast = useToastStore((state) => state.showToast);
    const navigate = useNavigate();
    const location = useLocation();

    const isAuthenticated = session !== null;

    useEffect(() => {
        checkSession();
    }, [checkSession, location.pathname]);

    useEffect(() => {
        void ensureBooksLoaded();
    }, [ensureBooksLoaded]);

    const handleLogout = () => {
        logout();
        showToast("You have been logged out.", "info");
        navigate("/");
    };

    const handleSkipToContent = () => {
        const main = document.getElementById("main-content");
        main?.focus();
    };

    return (
        <>
            <button type="button" className="skip-link" onClick={handleSkipToContent}>
                Skip to main content
            </button>

            <header>
                <Navbar bg="dark" variant="dark" expand="md" collapseOnSelect>
                    <Container>
                        <Navbar.Brand as={Link} to="/" className="fw-semibold">
                            Library Lending Desk
                        </Navbar.Brand>
                        <Navbar.Toggle aria-controls="main-navbar-nav" />
                        <Navbar.Collapse id="main-navbar-nav">
                            <Nav className="me-auto" aria-label="Main navigation">
                                <Nav.Link as={Link} to="/" active={location.pathname === "/"}>
                                    Home
                                </Nav.Link>
                                <Nav.Link
                                    as={Link}
                                    to="/books"
                                    active={location.pathname === "/books"}
                                >
                                    Catalog
                                </Nav.Link>
                                {isAuthenticated && (
                                    <>
                                        <Nav.Link
                                            as={Link}
                                            to="/loans"
                                            active={location.pathname === "/loans"}
                                        >
                                            Active Loans
                                        </Nav.Link>
                                        <Nav.Link
                                            as={Link}
                                            to="/books/new"
                                            active={location.pathname === "/books/new"}
                                        >
                                            Add Book
                                        </Nav.Link>
                                    </>
                                )}
                            </Nav>

                            <div className="d-flex align-items-center gap-2 mt-2 mt-md-0">
                                {isAuthenticated ? (
                                    <>
                                        <span className="text-light small">
                                            Signed in as <strong>{session.user.displayName}</strong>
                                        </span>
                                        <Button
                                            variant="outline-light"
                                            size="sm"
                                            onClick={handleLogout}
                                        >
                                            Log Out
                                        </Button>
                                    </>
                                ) : (
                                    <Link to="/login" className="btn btn-outline-light btn-sm">
                                        Librarian Login
                                    </Link>
                                )}
                            </div>
                        </Navbar.Collapse>
                    </Container>
                </Navbar>
            </header>

            <main id="main-content" tabIndex={-1} className="flex-grow-1 py-4">
                <Container>
                    <Outlet />
                </Container>
            </main>

            <footer className="bg-white border-top py-3 mt-auto">
                <Container className="d-flex flex-column flex-md-row justify-content-between gap-2 small text-muted">
                    <span>
                        Demo mode: Changes made during this session reset when the page is refreshed.
                    </span>
                    <span className="text-nowrap">Library Book Lending Desk</span>
                </Container>
            </footer>

            <ToastNotice />
        </>
    );
}
