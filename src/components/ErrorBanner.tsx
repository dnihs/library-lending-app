import { Alert, Button } from "react-bootstrap";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

// Error alert with retry and dismiss actions
export default function ErrorBanner({
  message,
  onRetry,
  onDismiss,
}: ErrorBannerProps) {
  return (
    <Alert
      variant="danger"
      role="alert"
      dismissible={Boolean(onDismiss)}
      onClose={onDismiss}
      className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2"
    >
      <span>{message}</span>
      {onRetry && (
        <Button
          variant="outline-danger"
          size="sm"
          onClick={onRetry}
          className="align-self-start align-self-sm-center"
        >
          Try Again
        </Button>
      )}
    </Alert>
  );
}
