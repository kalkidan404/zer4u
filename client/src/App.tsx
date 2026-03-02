import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/hooks/use-auth";

// Pages
import Calculator from "./pages/Calculator";
import Dashboard from "./pages/Dashboard";
import Journal from "./pages/Journal";
import Evidence from "./pages/Evidence";
import Analysis from "./pages/Analysis";
import Contact from "./pages/Contact";
import { VaultLayout } from "./components/VaultLayout";

// Wrapper to protect vault routes
function ProtectedVaultRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // If someone tries to navigate directly without auth, throw them to the calculator
    window.location.replace("/");
    return null;
  }

  return (
    <VaultLayout>
      <Component />
    </VaultLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public / Disguise Route */}
      <Route path="/" component={Calculator} />
      
      {/* Protected Vault Routes */}
      <Route path="/vault">
        {() => <ProtectedVaultRoute component={Dashboard} />}
      </Route>
      <Route path="/vault/journal">
        {() => <ProtectedVaultRoute component={Journal} />}
      </Route>
      <Route path="/vault/evidence">
        {() => <ProtectedVaultRoute component={Evidence} />}
      </Route>
      <Route path="/vault/analysis">
        {() => <ProtectedVaultRoute component={Analysis} />}
      </Route>
      <Route path="/vault/contact">
        {() => <ProtectedVaultRoute component={Contact} />}
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
