import React from "react";
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    this.props.onError?.(error, info);
  }
  render() {
    if (this.state.hasError)
      return (
        <div className="admin-page">
          <div className="admin-alert admin-alert--danger">
            <strong>Application error</strong>
            <p className="mb-0">
              An unexpected error occurred. Refresh the page or contact support.
            </p>
          </div>
        </div>
      );
    return this.props.children;
  }
}
