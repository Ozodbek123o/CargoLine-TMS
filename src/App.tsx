import { lazy, Suspense } from 'react';
import { LoadingState } from './components/common/StateBlocks';

const PublicTrackingPage = lazy(() => import('./pages/PublicTrackingPage'));
const ProductGate = lazy(() =>
  import('./components/auth/ProductGate').then(({ ProductGate: component }) => ({
    default: component,
  }))
);

const AppLoading: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
    <LoadingState compact title="Ilova yuklanmoqda..." />
  </div>
);

export function App() {
  if (window.location.pathname === '/track') {
    return (
      <Suspense fallback={<AppLoading />}>
        <PublicTrackingPage />
      </Suspense>
    );
  }
  return (
    <Suspense fallback={<AppLoading />}>
      <ProductGate />
    </Suspense>
  );
}

export default App;
