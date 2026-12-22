import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuthStore } from "../store/useAuthStore";

// Mount login page and protected loans route for each test
function renderProtectedApp(initialPath: string = "/loans") {
    return render(
        <MemoryRouter initialEntries={[initialPath]}>
            <Routes>
                <Route path="/login" element={<h1>Login Screen</h1>} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/loans" element={<h1>Active Loans Screen</h1>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    );
}

// Reset the auth state before each test
beforeEach(() => {
    sessionStorage.clear();
    useAuthStore.setState({ session: null });
});

describe("ProtectedRoute", () => {
    it("redirects unauthenticated users to /login", () => {
        renderProtectedApp();
        expect(screen.getByText("Login Screen")).toBeInTheDocument();
    });

    it("redirects users with an expired token to /login", async () => {
        // Make the session expire before test starts
        useAuthStore.setState({
            session: {
                user: {
                    username: "librarian@library.demo",
                    displayName: "Head Librarian",
                    role: "librarian",
                },
                token: "lib-demo-token-expired",
                expiresAt: Date.now() - 1000,
            },
        });

        renderProtectedApp();
        // Wait until the redirect to the login page finishes
        expect(await screen.findByText("Login Screen")).toBeInTheDocument();
    });

    it("renders protected content when session is valid", () => {
        useAuthStore.setState({
            session: {
                user: {
                    username: "librarian@library.demo",
                    displayName: "Head Librarian",
                    role: "librarian",
                },
                token: "lib-demo-token-valid",
                expiresAt: Date.now() + 60_000,
            },
        });

        renderProtectedApp();
        expect(screen.getByText("Active Loans Screen")).toBeInTheDocument();
    });
});
