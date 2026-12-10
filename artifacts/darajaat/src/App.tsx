import { type ReactNode } from 'react';
import { ErrorBoundary } from '@/components/error-boundary';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import Session from '@/pages/session';
import Barakah from '@/pages/barakah';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/">{() => <Home />}</Route>
        <Route path="/dua/new">{() => <Home editor="new" />}</Route>
        <Route path="/dua/:id/edit">{(p) => <Home editor={p.id} />}</Route>
        <Route path="/session" component={Session} />
        <Route path="/barakah" component={Barakah} />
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

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Router />
    </WouterRouter>
  );
}

export default App;
