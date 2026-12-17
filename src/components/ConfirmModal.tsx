import { Button, Modal } from "react-bootstrap";

interface ConfirmModalProps {
    show: boolean;
    title: string;
    body: string;
    confirmLabel: string;
    confirmVariant?: "danger" | "primary" | "success";
    onConfirm: () => void;
    onCancel: () => void;
    isLoading?: boolean;
}

// Dialog for Delete Book and Return Book flows
export default function ConfirmModal({
    show,
    title,
    body,
    confirmLabel,
    confirmVariant = "danger",
    onConfirm,
    onCancel,
    isLoading = false,
}: ConfirmModalProps) {
    return (
        <Modal show={show} onHide={onCancel} centered>
            <Modal.Header closeButton>
                <Modal.Title as="h2" className="h5">
                    {title}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <p className="mb-0">{body}</p>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
                    Cancel
                </Button>
                <Button
                    variant={confirmVariant}
                    onClick={onConfirm}
                    disabled={isLoading}
                >
                    {isLoading ? "Processing..." : confirmLabel}
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
