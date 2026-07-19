"use client";

import { Component, type ReactNode, type ErrorInfo } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly fallback?: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
  readonly error: Error | null;
  readonly errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });
    if (typeof console !== "undefined") {
      console.error("[StadiumOS ErrorBoundary]", error, errorInfo);
    }
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleGoHome = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-stadium-rose/5 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-15%] h-[500px] w-[500px] rounded-full bg-stadium-purple/5 blur-[120px]" />
          </div>

          <div
            role="alert"
            aria-live="assertive"
            className="relative z-10 w-full max-w-lg bg-white/[0.06] backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-glass-lg animate-fade-in"
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-stadium-rose/20 to-stadium-amber/20 mb-6">
                <AlertTriangle className="h-8 w-8 text-stadium-rose" />
              </div>

              <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
              <p className="text-sm text-white/50 mb-6 max-w-sm">
                An unexpected error occurred while rendering this page.
                Our team has been notified automatically.
              </p>

              {this.state.error && (
                <details className="w-full mb-6">
                  <summary className="text-xs text-white/30 cursor-pointer hover:text-white/50 transition-colors mb-2">
                    Technical details
                  </summary>
                  <div className="rounded-xl bg-black/20 border border-white/5 p-4 text-left">
                    <p className="text-xs text-stadium-rose font-mono mb-2">
                      {this.state.error.name}: {this.state.error.message}
                    </p>
                    {this.state.errorInfo && (
                      <pre className="text-[10px] text-white/30 font-mono whitespace-pre-wrap overflow-x-auto max-h-40 overflow-y-auto">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    )}
                  </div>
                </details>
              )}

              <div className="flex gap-3">
                <button
                  onClick={this.handleReset}
                  className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-5 py-2.5 text-sm font-medium hover:bg-white/10 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-stadium-blue/50 focus:ring-offset-2 focus:ring-offset-transparent"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try Again
                </button>
                <button
                  onClick={this.handleGoHome}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-stadium-blue to-stadium-cyan px-5 py-2.5 text-sm font-medium text-white shadow-glow hover:shadow-glow-cyan hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-stadium-cyan/50 focus:ring-offset-2 focus:ring-offset-transparent"
                >
                  <Home className="h-4 w-4" />
                  Go to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
