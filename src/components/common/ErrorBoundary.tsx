"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { logError, createApiError, ErrorType } from "@/lib/errors";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorId: string | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorId: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Handle chunk loading errors specifically
    if (
      error.name === "ChunkLoadError" ||
      error.message?.includes("Loading chunk")
    ) {
      console.warn("Chunk loading error detected, attempting recovery...");
      // Attempt to reload the page after a short delay
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      return;
    }

    // Log the error
    const apiError = createApiError(error, undefined, {
      componentStack: errorInfo.componentStack,
      errorBoundary: true,
      errorId: this.state.errorId,
    });

    logError(apiError);

    // Call optional error handler
    this.props.onError?.(error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorId: null,
    });
  };

  private handleGoHome = () => {
    window.location.href = "/";
  };

  private handleReportError = () => {
    // In a real app, this would open a feedback form or send to error reporting service
    const errorDetails = {
      errorId: this.state.errorId,
      message: this.state.error?.message,
      stack: this.state.error?.stack,
      userAgent:
        typeof navigator !== "undefined" ? navigator.userAgent : "unknown",
      url: typeof window !== "undefined" ? window.location.href : "unknown",
      timestamp: new Date().toISOString(),
    };

    // Show user feedback
    alert("오류가 신고되었습니다. 빠른 시일 내에 해결하도록 하겠습니다.");
  };

  public render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gradient-to-br from-cream-50 via-peach-50 to-rose-50 flex items-center justify-center p-4">
          <Card className="max-w-md w-full border-red-100 bg-white/90">
            <CardContent className="p-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  앗! 문제가 발생했어요
                </h2>
                <p className="text-sm text-gray-600 mb-4">
                  예상치 못한 오류가 발생했습니다. 잠시 후 다시 시도해주세요.
                </p>

                {process.env.NODE_ENV === "development" && this.state.error && (
                  <details className="text-left bg-gray-50 p-3 rounded text-xs text-gray-700 mb-4">
                    <summary className="cursor-pointer font-medium">
                      개발자 정보 (오류 ID: {this.state.errorId})
                    </summary>
                    <pre className="mt-2 whitespace-pre-wrap break-all">
                      {this.state.error.message}
                      {"\n\n"}
                      {this.state.error.stack}
                    </pre>
                  </details>
                )}
              </div>

              <div className="space-y-2">
                <Button
                  onClick={this.handleRetry}
                  className="w-full bg-peach-500 hover:bg-peach-600 text-white"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  다시 시도
                </Button>

                <Button
                  variant="outline"
                  onClick={this.handleGoHome}
                  className="w-full border-peach-200 text-peach-700 hover:bg-peach-50"
                >
                  <Home className="w-4 h-4 mr-2" />
                  홈으로 가기
                </Button>

                <Button
                  variant="ghost"
                  onClick={this.handleReportError}
                  className="w-full text-gray-500 hover:text-gray-700 text-sm"
                >
                  오류 신고하기
                </Button>
              </div>

              <p className="text-xs text-gray-400">
                문제가 계속되면 잠시 후 다시 방문해주세요.
              </p>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

// Higher-order component for easy wrapping
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, "children">
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${
    Component.displayName || Component.name
  })`;

  return WrappedComponent;
}

// Hook for manual error reporting in functional components
export function useErrorHandler() {
  return (error: Error, context?: Record<string, unknown>) => {
    const apiError = createApiError(error, undefined, {
      ...context,
      manual: true,
      timestamp: new Date().toISOString(),
    });

    logError(apiError);

    // Re-throw to let error boundary catch it
    throw apiError;
  };
}
