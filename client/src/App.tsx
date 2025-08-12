import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import Login from "@/pages/login";
import EmployeeDashboard from "@/pages/employee-dashboard";
import ManagerDashboard from "@/pages/manager-dashboard";
import ManagerEmployees from "@/pages/manager-employees";
import ManagerTasks from "@/pages/manager-tasks";
import ManagerReports from "@/pages/manager-reports";
import ManagerSettings from "@/pages/manager-settings";
import NotFound from "@/pages/not-found";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-100">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex h-screen bg-slate-900">
      <Sidebar />
      <main className="flex-1 lg:ml-72">
        <Header />
        <div className="p-4 lg:p-6 pb-20">
          <Switch>
            <Route path="/" component={user.role === "manager" ? ManagerDashboard : EmployeeDashboard} />
            <Route path="/dashboard" component={user.role === "manager" ? ManagerDashboard : EmployeeDashboard} />
            <Route path="/employees" component={user.role === "manager" ? ManagerEmployees : NotFound} />
            <Route path="/tasks" component={user.role === "manager" ? ManagerTasks : EmployeeDashboard} />
            <Route path="/reports" component={user.role === "manager" ? ManagerReports : NotFound} />
            <Route path="/settings" component={user.role === "manager" ? ManagerSettings : NotFound} />
            <Route component={NotFound} />
          </Switch>
        </div>
      </main>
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
