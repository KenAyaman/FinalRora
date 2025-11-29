
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import { ThemeProvider } from "./components/theme-provider";

// Medicine Module Pages
import NewRequest from "./pages/medicines/NewRequest";
import ClinicRequests from "./pages/medicines/ClinicRequests";
import TreasurerRequests from "./pages/medicines/TreasurerRequests";
import RequestHistory from "./pages/medicines/RequestHistory";
import Inventory from "./pages/medicines/Inventory";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="patients" element={<Patients />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="settings" element={<Settings />} />

                {/* Medicine Module Routes */}
                <Route path="new-request" element={<NewRequest />} />
                <Route path="my-requests" element={<ClinicRequests />} />
                <Route path="pending-requests" element={<TreasurerRequests />} />
                <Route path="request-history" element={<RequestHistory />} />
                <Route path="inventory" element={<Inventory />} />

              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ThemeProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
