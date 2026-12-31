import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
  resetKey: string;
  onGoHome: () => void;
}

interface State {
  hasError: boolean;
}

export class ToolErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error handled gracefully by fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto px-6 py-16">
          <div className="glass-surface rounded-2xl p-8 text-center space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              This tool ran into a problem
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Your saved preferences and other tools are unaffected. Try resetting this tool or returning to the hub.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false })}
                className="glass-primary-btn inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retry Tool
              </button>
              <button
                type="button"
                onClick={this.props.onGoHome}
                className="glass-control px-4 py-2 text-sm font-medium rounded-xl text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Back to Hub
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
