import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public props: Props;
  public state: State = {
    hasError: false,
    error: null
  };

  constructor(props: Props) {
    super(props);
    this.props = props;
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in app:', error, errorInfo);
  }

  private handleReload = () => {
    // Clear potentially corrupted local state if needed
    try {
      // Keep admin credentials but soft reset games state if corrupted
      window.location.reload();
    } catch (e) {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="glass glass-strong max-w-md w-full rounded-[28px] p-8 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[#fff2db] text-[#8a5300]">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="text-[22px] font-bold tracking-tight">This page hit an error</h2>
            <p className="mt-2 text-[15px] text-ink-2">Reload to try again. Your games are safe.</p>
            {this.state.error?.message && (
              <pre className="mt-4 max-h-32 overflow-auto rounded-2xl bg-black/5 p-3 text-left text-[12px] text-[#a12a2a] whitespace-pre-wrap">
                {this.state.error.message}
              </pre>
            )}
            <button onClick={this.handleReload} className="pill pill-dark mt-6 w-full">
              <RefreshCw className="w-4 h-4" /> Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
