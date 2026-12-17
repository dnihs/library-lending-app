import { Form } from "react-bootstrap";

export interface SelectOption {
    label: string;
    value: string;
}

interface FormFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    error?: string;
    type?: "text" | "password" | "number" | "date" | "search" | "email";
    as?: "input" | "textarea" | "select";
    rows?: number;
    options?: readonly SelectOption[];
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    autoComplete?: string;
    min?: string | number;
    max?: string | number;
    className?: string;
}

// Form field with  label and validation message
export default function FormField({
    id,
    label,
    value,
    onChange,
    onBlur,
    error,
    type = "text",
    as = "input",
    rows = 3,
    options = [],
    placeholder,
    required = false,
    disabled = false,
    autoComplete,
    min,
    max,
    className = "mb-3",
}: FormFieldProps) {
    const errorId = `${id}-error`;
    const hasError = Boolean(error);

    return (
        <Form.Group controlId={id} className={className}>
            <Form.Label>
                {label}
                {required && (
                    <span className="text-danger ms-1" aria-hidden="true">
                        *
                    </span>
                )}
            </Form.Label>

            {as === "select" ? (
                <Form.Select
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    onBlur={onBlur}
                    isInvalid={hasError}
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errorId : undefined}
                    required={required}
                    disabled={disabled}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </Form.Select>
            ) : as === "textarea" ? (
                <Form.Control
                    as="textarea"
                    rows={rows}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    onBlur={onBlur}
                    isInvalid={hasError}
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errorId : undefined}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                />
            ) : (
                <Form.Control
                    type={type}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    onBlur={onBlur}
                    isInvalid={hasError}
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errorId : undefined}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    autoComplete={autoComplete}
                    min={min}
                    max={max}
                />
            )}

            {hasError && (
                <Form.Control.Feedback id={errorId} type="invalid">
                    {error}
                </Form.Control.Feedback>
            )}
        </Form.Group>
    );
}
