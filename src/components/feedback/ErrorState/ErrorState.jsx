import React from "react";
import Button from "../../common/Button/Button.jsx";
export default function ErrorState({
  title = "Something went wrong",
  message = "Please try again.",
  onRetry,
}) {
  return (
    <div className="admin-error-state">
      <i className="bi bi-exclamation-triangle" />
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
