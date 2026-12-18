import { type ReactNode, useEffect, useState } from 'react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Onboarding } from '@/components/onboarding';
import { actions, useStore } from '@/lib/store';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import Session from '@/pages/session';
import Barakah from '@/pages/barakah';
import Reflect from '@/pages/reflect';
import Week from '@/pages/week';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

declare global {
  interface Window {
    __darajaatSplash?: {
      startedAt: number;
      isDone: () => boolean;
      onDone: (cb: () => void) => void;
      dismiss: () => void;
    };
  }
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/">{() => <Home />}</Route>
        <Route path="/dua/new">{() => <Home editor="new" />}</Route>
        <Route path="/dua/:id/edit">{(p) => <Home editor={p.id} />}</Route>
        <Route path="/session" component={Session} />
        <Route path="/barakah" component={Barakah} />
        <Route path="/reflect" component={Reflect} />
        <Route path="/week" component={Week} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const key = location.startsWith('/dua') ? '/' : location;
  return <ErrorBoundary resetKey={key}>{children}</ErrorBoundary>;
}

function AppShell() {
  const { onboardingOpen, loading } = useStore();
  const [location, setLocation] = useLocation();
  const [splashDone, setSplashDone] = useState(() => {
    if (typeof window === 'undefined' || !window.__darajaatSplash) return true;
    return window.__darajaatSplash.isDone();
  });

  useEffect(() => {
    const splash = window.__darajaatSplash;
    if (!splash) {
      setSplashDone(true);
      return;
    }
    splash.onDone(() => setSplashDone(true));
  }, []);

  useEffect(() => {
    if (loading) return;
    window.__darajaatSplash?.dismiss();
  }, [loading]);

  if (onboardingOpen) {
    if (!splashDone) {
      return null;
    }
    return (
      <Onboarding
        onComplete={() => {
          actions.completeOnboarding();
          if (location !== '/') {
            setLocation('/');
          }
        }}
      />
    );
  }

  return <Router />;
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <AppShell />
    </WouterRouter>
  );
}

export default App;
