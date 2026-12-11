import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches runtime or lazy-chunk loading errors so stale deployments
 * present a clean recovery prompt instead of crashing the whole UI.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('UI ErrorBoundary caught an error:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-[#070a13]/90 backdrop-blur-md"
        >
          <div className="max-w-md w-full p-6 rounded-2xl bg-[#0d1526] border border-[#1e2e4a] text-center space-y-4 shadow-2xl">
            <AlertTriangle size={36} className="text-amber-400 mx-auto" />
            <h2 className="text-lg font-bold font-display text-white">
              {this.props.fallbackTitle ?? 'Something went wrong'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              A component failed to load (this can happen right after a new deployment). Reloading the page usually resolves it.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw size={14} /> Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
