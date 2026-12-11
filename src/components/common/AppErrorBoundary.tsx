import React from 'react';
import { Button } from './Button';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('CargoLine TMS runtime error', error, info.componentStack);
  }

  private reload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-[100dvh] items-center justify-center bg-slate-950 px-4 text-slate-100">
          <section className="w-full max-w-lg rounded-3xl border border-red-500/30 bg-slate-900 p-7 text-center shadow-2xl">
            <h1 className="font-display text-xl font-bold">Dasturda kutilmagan xatolik yuz berdi</h1>
            <p className="mt-2 text-sm text-slate-400">
              Xavfsiz holatga qaytish uchun sahifani qayta yuklang.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={this.reload}
              className="mt-5"
            >
              Qayta yuklash
            </Button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
