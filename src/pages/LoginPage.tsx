import { useState, type FormEvent } from "react";
import { Button, Card, Col, Form, Row } from "react-bootstrap";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import ErrorBanner from "../components/ErrorBanner";
import FormField from "../components/FormField";
import { DEMO_CREDENTIALS } from "../services/authService";
import { useAuthStore } from "../store/useAuthStore";
import { useToastStore } from "../store/useToastStore";
import type { LoginCredentials } from "../types/auth";
import { hasFormErrors, validateLoginForm } from "../utils/validation";

interface LoginLocationState {
    from?: {
        pathname?: string;
    };
}

// Librarian login page with validation and demo credentials
export default function LoginPage() {
    const session = useAuthStore((state) => state.session);
    const login = useAuthStore((state) => state.login);
    const showToast = useToastStore((state) => state.showToast);
    const navigate = useNavigate();
    const location = useLocation();

    // Redirect to the requested page after login.
    const state = location.state as LoginLocationState | null;
    const redirectTo = state?.from?.pathname || "/books";

    const [credentials, setCredentials] = useState<LoginCredentials>({
        username: "",
        password: "",
    });
    const [touched, setTouched] = useState<
        Partial<Record<keyof LoginCredentials, boolean>>
    >({});
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);

    // Logged-in librarians do not need to stay on the login page.
    if (session) {
        return <Navigate to={redirectTo} replace />;
    }

    // Errors are shown after a field is touched or the form is submitted.
    const errors = validateLoginForm(credentials);
    const isValid = !hasFormErrors(errors);

    // Fill the form with the demo librarian account.
    const handleFillDemo = () => {
        setCredentials({
            username: DEMO_CREDENTIALS.username,
            password: DEMO_CREDENTIALS.password,
        });
        setTouched({ username: true, password: true });
        setAuthError(null);
    };

    // Replace the login page in history after signing in.
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitAttempted(true);
        if (!isValid) return;

        setIsSubmitting(true);
        setAuthError(null);
        try {
            const newSession = await login(credentials);
            showToast(`Signed in as ${newSession.user.displayName}.`, "success");
            navigate(redirectTo, { replace: true });
        } catch (error) {
            setAuthError(
                error instanceof Error ? error.message : "Unable to sign in.",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Row className="justify-content-center">
            <Col xs={12} md={8} lg={6}>
                <Card className="shadow-sm">
                    <Card.Body className="p-4">
                        <h1 className="h3 mb-2">Librarian Login</h1>
                        <p className="text-muted small mb-4">
                            Sign in to add, edit, delete, lend, and return books in the
                            library catalog.
                        </p>

                        {authError && (
                            <ErrorBanner
                                message={authError}
                                onDismiss={() => setAuthError(null)}
                            />
                        )}

                        <Form onSubmit={(event) => void handleSubmit(event)} noValidate>
                            <FormField
                                id="login-username"
                                label="Username"
                                type="email"
                                value={credentials.username}
                                onChange={(value) => {
                                    setCredentials((prev) => ({ ...prev, username: value }));
                                    setTouched((prev) => ({ ...prev, username: true }));
                                }}
                                onBlur={() =>
                                    setTouched((prev) => ({ ...prev, username: true }))
                                }
                                error={
                                    touched.username || submitAttempted
                                        ? errors.username
                                        : undefined
                                }
                                placeholder="librarian@library.demo"
                                autoComplete="username"
                                required
                                disabled={isSubmitting}
                            />

                            <FormField
                                id="login-password"
                                label="Password"
                                type="password"
                                value={credentials.password}
                                onChange={(value) => {
                                    setCredentials((prev) => ({ ...prev, password: value }));
                                    setTouched((prev) => ({ ...prev, password: true }));
                                }}
                                onBlur={() =>
                                    setTouched((prev) => ({ ...prev, password: true }))
                                }
                                error={
                                    touched.password || submitAttempted
                                        ? errors.password
                                        : undefined
                                }
                                placeholder="Enter demo password"
                                autoComplete="current-password"
                                required
                                disabled={isSubmitting}
                            />

                            <div className="d-grid gap-2 mt-3">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={!isValid || isSubmitting}
                                >
                                    {isSubmitting ? "Signing in..." : "Sign In"}
                                </Button>
                            </div>
                        </Form>

                        <div className="bg-light border rounded p-3 mt-4 small">
                            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                                <strong>Demo Librarian Credentials</strong>
                                <Button
                                    type="button"
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={handleFillDemo}
                                    disabled={isSubmitting}
                                >
                                    Fill Demo Credentials
                                </Button>
                            </div>
                            <p className="mb-1">
                                <strong>Username:</strong>{" "}
                                <code>{DEMO_CREDENTIALS.username}</code>
                            </p>
                            <p className="mb-2">
                                <strong>Password:</strong>{" "}
                                <code>{DEMO_CREDENTIALS.password}</code>
                            </p>
                            <p className="text-muted mb-0">
                                Simulated client-side authentication only (stored in{" "}
                                <code>sessionStorage</code> with a 1-hour expiry). Do not use
                                real passwords.
                            </p>
                        </div>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
}
