import { Component } from 'react';
import { BrowserRouter } from 'react-router';
import { LazyMotion, MotionConfig } from 'motion/react';
import { AppRouter } from '@routing/AppRouter.jsx';

const loadMotionFeatures = () =>
  import('@tools/motion/loadMotionFeatures.js').then((mod) => mod.default);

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
      const isArabic =
        typeof document !== 'undefined' &&
        document.documentElement.lang === 'ar';

      return (
        <div
          dir={isArabic ? 'rtl' : 'ltr'}
          lang={isArabic ? 'ar' : 'en'}
          className="flex min-h-dvh items-center justify-center bg-canvas p-6 text-center text-ink-primary"
        >
          <div className="w-full max-w-md space-y-4 rounded-3xl border border-border-subtle bg-surface p-6 shadow-xl">
            <h1 className="text-lg font-bold text-ink-primary">
              {isArabic ? 'ميقاتك' : 'Miqatak | ميقاتك'}
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              {isArabic
                ? 'حدث خطأ غير متوقع أثناء عرض الواجهة أو تحميل تحديث جديد. أعد تحميل الصفحة للمتابعة بأمان.'
                : 'Something went wrong while rendering the interface or loading a fresh update. Reload to recover cleanly.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="touch-manipulation min-h-11 rounded-2xl bg-accent-emerald px-5 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
              >
                {isArabic ? 'إعادة التحميل' : 'Reload Page'}
              </button>
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="touch-manipulation min-h-11 rounded-2xl border border-border-subtle bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-ink-primary transition-colors hover:border-accent-emerald/50"
              >
                {isArabic ? 'العودة لمواقيت الصلاة' : 'Prayer Times Home'}
              </button>
            </div>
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
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </MotionConfig>
      </LazyMotion>
    </AppErrorBoundary>
  );
}
