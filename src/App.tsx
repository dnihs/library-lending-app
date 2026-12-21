import { HashRouter, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import BooksPage from "./pages/BooksPage";
import BookDetailPage from "./pages/BookDetailPage";
import BookCreatePage from "./pages/BookCreatePage";
import BookEditPage from "./pages/BookEditPage";
import LoansPage from "./pages/LoansPage";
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
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route
            path="/login"
            element={<PlaceholderPage title="Librarian Login" />}
          />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/books/new" element={<BookCreatePage />} />
            <Route path="/books/:id/edit" element={<BookEditPage />} />
            <Route path="/loans" element={<LoansPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
