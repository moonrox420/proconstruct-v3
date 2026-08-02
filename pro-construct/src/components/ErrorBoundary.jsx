import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

/** Catches render-time errors anywhere below it and shows a recovery screen. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
     
    console.error('[ErrorBoundary] Unhandled UI error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="h-screen bg-base flex items-center justify-center p-6">
          <div className="max-w-lg w-full glass border border-red-500/30 rounded-3xl p-8 space-y-4 text-center">
            <AlertTriangle className="mx-auto text-red-400" size={40} />
            <h2 className="text-xl font-black uppercase text-red-400">Something broke</h2>
            <p className="text-sm text-slate-300">
              An unexpected error interrupted the interface. Reloading usually clears it.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-3 bg-neon text-slate-950 rounded-xl font-black text-xs uppercase"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
