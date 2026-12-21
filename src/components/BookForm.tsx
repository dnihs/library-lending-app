import { useState, type FormEvent } from "react";
import { Button, Card, Col, Form, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { BOOK_GENRES, type BookFormData, type BookGenre } from "../types/book";
import { hasFormErrors, validateBookForm } from "../utils/validation";
import ErrorBanner from "./ErrorBanner";
import FormField, { type SelectOption } from "./FormField";

const GENRE_OPTIONS: SelectOption[] = BOOK_GENRES.map((genre) => ({
    label: genre,
    value: genre,
}));

const DEFAULT_FORM_DATA: BookFormData = {
    title: "",
    author: "",
    isbn: "",
    genre: "Computer Science",
    publishedYear: "",
    description: "",
};

interface BookFormProps {
    initialValues?: BookFormData;
    onSubmit: (data: BookFormData) => Promise<void>;
    submitLabel: string;
    cancelTo: string;
    isSubmitting: boolean;
    submitError?: string | null;
    onDismissError?: () => void;
}

// Controlled book form reused by BookCreatePage and BookEditPage
export default function BookForm({
    initialValues,
    onSubmit,
    submitLabel,
    cancelTo,
    isSubmitting,
    submitError,
    onDismissError,
}: BookFormProps) {
    const [formData, setFormData] = useState<BookFormData>(
        initialValues ?? DEFAULT_FORM_DATA,
    );
    const [touched, setTouched] = useState<
        Partial<Record<keyof BookFormData, boolean>>
    >({});
    const [submitAttempted, setSubmitAttempted] = useState(false);

    const errors = validateBookForm(formData);
    const isValid = !hasFormErrors(errors);

    const updateField = <K extends keyof BookFormData>(
        field: K,
        value: BookFormData[K],
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const markTouched = (field: keyof BookFormData) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const getFieldError = (field: keyof BookFormData): string | undefined => {
        return touched[field] || submitAttempted ? errors[field] : undefined;
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitAttempted(true);
        if (!isValid) return;
        await onSubmit(formData);
    };

    return (
        <Card className="shadow-sm">
            <Card.Body className="p-4">
                {submitError && (
                    <ErrorBanner message={submitError} onDismiss={onDismissError} />
                )}

                <Form onSubmit={(event) => void handleSubmit(event)} noValidate>
                    <Row>
                        <Col xs={12} md={6}>
                            <FormField
                                id="book-title"
                                label="Title"
                                value={formData.title}
                                onChange={(value) => updateField("title", value)}
                                onBlur={() => markTouched("title")}
                                error={getFieldError("title")}
                                placeholder="e.g. Refactoring"
                                required
                                disabled={isSubmitting}
                            />
                        </Col>

                        <Col xs={12} md={6}>
                            <FormField
                                id="book-author"
                                label="Author"
                                value={formData.author}
                                onChange={(value) => updateField("author", value)}
                                onBlur={() => markTouched("author")}
                                error={getFieldError("author")}
                                placeholder="e.g. Martin Fowler"
                                required
                                disabled={isSubmitting}
                            />
                        </Col>
                    </Row>

                    <Row>
                        <Col xs={12} md={4}>
                            <FormField
                                id="book-isbn"
                                label="ISBN (10 or 13)"
                                value={formData.isbn}
                                onChange={(value) => updateField("isbn", value)}
                                onBlur={() => markTouched("isbn")}
                                error={getFieldError("isbn")}
                                placeholder="e.g. 978-0134757599"
                                required
                                disabled={isSubmitting}
                            />
                        </Col>

                        <Col xs={12} md={4}>
                            <FormField
                                id="book-genre"
                                label="Genre"
                                as="select"
                                value={formData.genre}
                                onChange={(value) => updateField("genre", value as BookGenre)}
                                onBlur={() => markTouched("genre")}
                                options={GENRE_OPTIONS}
                                required
                                disabled={isSubmitting}
                            />
                        </Col>

                        <Col xs={12} md={4}>
                            <FormField
                                id="book-year"
                                label="Published Year"
                                type="number"
                                value={formData.publishedYear}
                                onChange={(value) => updateField("publishedYear", value)}
                                onBlur={() => markTouched("publishedYear")}
                                error={getFieldError("publishedYear")}
                                placeholder="e.g. 2018"
                                required
                                disabled={isSubmitting}
                            />
                        </Col>
                    </Row>

                    <FormField
                        id="book-description"
                        label="Description"
                        as="textarea"
                        rows={4}
                        value={formData.description}
                        onChange={(value) => updateField("description", value)}
                        onBlur={() => markTouched("description")}
                        error={getFieldError("description")}
                        placeholder="Write a brief summary (15–500 characters)..."
                        required
                        disabled={isSubmitting}
                    />

                    <div className="d-flex flex-wrap gap-2 mt-3">
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={!isValid || isSubmitting}
                        >
                            {isSubmitting ? "Saving..." : submitLabel}
                        </Button>
                        <Link to={cancelTo} className="btn btn-outline-secondary">
                            Cancel
                        </Link>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
}
