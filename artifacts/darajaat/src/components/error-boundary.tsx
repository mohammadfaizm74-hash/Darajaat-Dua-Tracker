import {
  Component,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from "react";

export interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  FallbackComponent?: ComponentType<ErrorFallbackProps>;
  resetKey?: unknown;
}

interface ErrorBoundaryState {
  error: Error | null;
}

function toError(value: unknown): Error {
  if (value instanceof Error) return value;
  if (typeof value === "string") return new Error(value);
  try {
    return new Error(JSON.stringify(value));
  } catch {
    return new Error(String(value));
  }
}

function DefaultFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <div
      role="alert"
      className="min-h-dvh w-full flex items-center justify-center bg-white text-[#161616] p-6"
    >
      <div className="max-w-md w-full">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B6B6B]">
          Error
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-[#161616] mt-2">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm text-[#6B6B6B] leading-relaxed">
          Your duas are still safe in this browser&apos;s local storage. Try reloading this view.
        </p>
        {import.meta.env.DEV ? (
          <pre className="mt-4 overflow-x-auto rounded-[4px] border border-[#E5E5E5] bg-[#F7F7F5] p-3 text-left text-xs text-[#161616]">
            {error.message || String(error)}
          </pre>
        ) : null}
        <button
          type="button"
          onClick={resetError}
          className="mt-6 min-h-[44px] rounded-[4px] bg-[#161616] text-white px-6 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: toError(error) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error("ErrorBoundary caught an error:", toError(error), info.componentStack);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.error !== null && prevProps.resetKey !== this.props.resetKey) {
      this.resetError();
    }
  }

  resetError = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (error === null) return this.props.children;
    const Fallback = this.props.FallbackComponent ?? DefaultFallback;
    return <Fallback error={error} resetError={this.resetError} />;
  }
}
