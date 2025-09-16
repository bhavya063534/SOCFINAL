import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AlertDetail from "./pages/AlertDetail";
import IncidentDetail from "./pages/IncidentDetail";
import AnalystDashboard from "./pages/AnalystDashboard";
import Alerts from "./pages/Alerts";
import Incidents from "./pages/Incidents";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RequireAuth from "./components/RequireAuth";
import { AuthProvider } from "./hooks/use-auth";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/" element={<RequireAuth><Index /></RequireAuth>} />
            <Route path="/alert/:id" element={<RequireAuth><AlertDetail /></RequireAuth>} />
            <Route path="/incident/:id" element={<RequireAuth><IncidentDetail /></RequireAuth>} />
            <Route path="/incidents" element={<RequireAuth><Incidents /></RequireAuth>} />
            <Route path="/analyst" element={<RequireAuth><AnalystDashboard /></RequireAuth>} />
            <Route path="/alerts" element={<RequireAuth><Alerts /></RequireAuth>} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
