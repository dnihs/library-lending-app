import { HashRouter, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import BooksPage from "./pages/BooksPage";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFoundPage from "./pages/NotFoundPage";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1 className="h3">{title}</h1>
      {/* Placeholder */}
      <p className="text-muted">Coming in the next commit.</p>
    </section>
  );
}

// Routes for the pages defined
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<BooksPage />} />
          <Route
            path="/books/:id"
            element={<PlaceholderPage title="Book Details" />}
          />
          <Route
            path="/login"
            element={<PlaceholderPage title="Librarian Login" />}
          />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/books/new"
              element={<PlaceholderPage title="Add Book" />}
            />
            <Route
              path="/books/:id/edit"
              element={<PlaceholderPage title="Edit Book" />}
            />
            <Route
              path="/loans"
              element={<PlaceholderPage title="Active Loans" />}
            />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
