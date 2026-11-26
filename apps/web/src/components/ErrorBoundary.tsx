import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import { SafarLogo } from './SafarLogo';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    // Log only non-sensitive error type; never expose secrets to console
    console.error('Safar UI boundary caught an error:', error.name);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-forest-950 text-ivory-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-forest-900 border border-forest-700 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="flex justify-center">
              <SafarLogo size="lg" />
            </div>
            <div className="inline-flex items-center space-x-2 text-terracotta-400 text-xs font-bold uppercase tracking-widest">
              <ShieldAlert className="w-4 h-4" />
              <span>Safe Recovery Mode</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl text-ivory-50">
              A Bump on the Road
            </h1>
            <p className="text-sm text-sandstone-300 leading-relaxed">
              Safar caught an unexpected screen error before it could affect your account or trip data.
              Your session remains private and protected.
            </p>
            <button
              onClick={this.handleReload}
              className="w-full inline-flex items-center justify-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-3 px-5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Safar Safely</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
