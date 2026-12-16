import { Component } from 'react';
import { BrowserRouter } from 'react-router';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { AppRouter } from '@routing/AppRouter.jsx';

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-canvas p-6 text-center text-ink-primary">
          <div className="max-w-md rounded-2xl border border-border-subtle bg-surface p-6">
            <h1 className="text-lg font-bold">Miqatak | ميقاتك</h1>
            <p className="mt-2 text-sm text-ink-muted">
              Something went wrong while rendering the interface. Reload to recover cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-accent-emerald px-4 py-2 text-sm font-semibold text-white"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </MotionConfig>
      </LazyMotion>
    </AppErrorBoundary>
  );
}
