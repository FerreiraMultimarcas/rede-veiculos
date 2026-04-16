import React from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getAuthProfile } from "@/lib/auth";

import { MainLayout, DashboardLayout } from "@/components/layout";
import Home from "@/pages/Home";
import Estoque from "@/pages/Estoque";
import VehicleDetail from "@/pages/VehicleDetail";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Contato from "@/pages/Contato";
import EsqueciSenha from "@/pages/EsqueciSenha";
import DashboardOverview from "@/pages/Dashboard/Overview";
import DashboardVehicles from "@/pages/Dashboard/Vehicles";
import VehicleForm from "@/pages/Dashboard/VehicleForm";
import DashboardLeads from "@/pages/Dashboard/Leads";
import DashboardProfile from "@/pages/Dashboard/Profile";
import AdminOverview from "@/pages/Admin/Overview";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

function AdminGuard({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const profile = getAuthProfile();
  if (!profile || profile.role !== "admin") {
    setTimeout(() => setLocation("/dashboard"), 0);
    return null;
  }
  return <>{children}</>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Switch>
            <Route path="/login" component={Login} />
            <Route path="/cadastro" component={Signup} />
            <Route path="/esqueci-senha" component={EsqueciSenha} />

            <Route path="/dashboard/:rest*">
              <DashboardLayout>
                <Switch>
                  <Route path="/dashboard/veiculos/novo" component={VehicleForm} />
                  <Route path="/dashboard/veiculos/:id/editar" component={VehicleForm} />
                  <Route path="/dashboard/veiculos" component={DashboardVehicles} />
                  <Route path="/dashboard/leads" component={DashboardLeads} />
                  <Route path="/dashboard/perfil" component={DashboardProfile} />
                  <Route path="/dashboard" component={DashboardOverview} />
                </Switch>
              </DashboardLayout>
            </Route>

            <Route path="/dashboard">
              <DashboardLayout>
                <DashboardOverview />
              </DashboardLayout>
            </Route>

            <Route path="/admin/:rest*">
              <DashboardLayout>
                <AdminGuard>
                  <AdminOverview />
                </AdminGuard>
              </DashboardLayout>
            </Route>

            <Route path="/admin">
              <DashboardLayout>
                <AdminGuard>
                  <AdminOverview />
                </AdminGuard>
              </DashboardLayout>
            </Route>

            <Route>
              <MainLayout>
                <Switch>
                  <Route path="/" component={Home} />
                  <Route path="/estoque" component={Estoque} />
                  <Route path="/contato" component={Contato} />
                  <Route path="/veiculo/:id" component={VehicleDetail} />
                  <Route component={NotFound} />
                </Switch>
              </MainLayout>
            </Route>
          </Switch>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
