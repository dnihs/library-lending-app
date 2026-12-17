import { Toast, ToastContainer } from "react-bootstrap";
import { useToastStore } from "../store/useToastStore";

// Global notification rendered once inside Layout
export default function ToastNotice() {
    const { show, message, variant, hideToast } = useToastStore();
    const textClass = variant === "info" ? "text-dark" : "text-white";

    return (
        <ToastContainer
            position="bottom-end"
            className="p-3 position-fixed"
            style={{ zIndex: 1080 }}
        >
            <Toast
                show={show}
                onClose={hideToast}
                bg={variant}
                delay={3500}
                autohide
                role="status"
                aria-live="polite"
            >
                <Toast.Header closeButton>
                    <strong className="me-auto">Library Desk</strong>
                </Toast.Header>
                <Toast.Body className={textClass}>{message}</Toast.Body>
            </Toast>
        </ToastContainer>
    );
}
