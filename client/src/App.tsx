import { Switch, Route } from "wouter";
import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/navigation";
import { authService, type AuthUser } from "@/lib/auth";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import LDPractice from "@/pages/ld-practice";
import PublicSpeaking from "@/pages/public-speaking";
import TongueTwisters from "@/pages/tongue-twisters";
import NotFound from "@/pages/not-found";

function Router() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChange((authUser) => {
      setUser(authUser);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-neutral">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation user={user} onAuthChange={setUser} />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/dashboard">
          {user ? <Dashboard user={user} /> : <Home />}
        </Route>
        <Route path="/ld-practice">
          {user ? <LDPractice user={user} /> : <Home />}
        </Route>
        <Route path="/public-speaking">
          {user ? <PublicSpeaking user={user} /> : <Home />}
        </Route>
        <Route path="/tongue-twisters">
          {user ? <TongueTwisters user={user} /> : <Home />}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </div>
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
