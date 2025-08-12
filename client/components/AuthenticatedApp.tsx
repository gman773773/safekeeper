import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

// Components
import { Layout } from "./Layout";
import { LoginModal } from "./LoginModal";
import { StoreProvider } from "../lib/storeContext";

// Pages
import Dashboard from "../pages/Dashboard";
import Analytics from "../pages/Analytics";
import CasesManagement from "../pages/CasesManagement";
import ClientsManagement from "../pages/ClientsManagement";
import DocumentManagement from "../pages/DocumentManagement";
import TasksDeadlines from "../pages/TasksDeadlines";
import EnhancedTasksDeadlines from "../pages/EnhancedTasksDeadlines";
import Calendar from "../pages/Calendar";
import LegalTemplates from "../pages/LegalTemplates";
import IDCODashboard from "../pages/IDCODashboard";
import PrivateDashboard from "../pages/PrivateDashboard";
import OtherCasesDashboard from "../pages/OtherCasesDashboard";
import AllCasesDashboard from "../pages/AllCasesDashboard";
import CaseDetailComprehensive from "../pages/CaseDetailComprehensive";
import ClientDetailSafe from "../pages/ClientDetailSafe";
import SupabaseTest from "../pages/SupabaseTest";
import NotFound from "../pages/NotFound";

// Auth
import { useAuth } from "../lib/authService";
import { collaborationService } from "../lib/collaborationService";

const queryClient = new QueryClient();

function AuthenticatedRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cases" element={<AllCasesDashboard />} />
        <Route path="/cases/:id" element={<CaseDetailComprehensive />} />
        <Route path="/other-cases" element={<OtherCasesDashboard />} />
        <Route path="/clients" element={<ClientsManagement />} />
        <Route path="/clients/:id" element={<ClientDetailSafe />} />
        <Route path="/tasks" element={<TasksDeadlines />} />
        <Route path="/enhanced-tasks" element={<EnhancedTasksDeadlines />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/documents" element={<DocumentManagement />} />
        <Route path="/templates" element={<LegalTemplates />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route
          path="/motion-to-vacate/idco"
          element={
            <div>
              {console.log("🔍 Loading IDCO Dashboard route")}
              <IDCODashboard />
            </div>
          }
        />
        <Route
          path="/motion-to-vacate/private"
          element={
            <div>
              {console.log("🔍 Loading Private Dashboard route")}
              <PrivateDashboard />
            </div>
          }
        />
        <Route path="/supabase-test" element={<SupabaseTest />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

function AppContent() {
  const { user, isAuthenticated } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(!isAuthenticated);

  // Initialize collaboration when user logs in
  useEffect(() => {
    if (user && isAuthenticated) {
      collaborationService
        .initialize({
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        })
        .catch((error) => {
          console.warn("Failed to initialize collaboration:", error);
        });

      setShowLoginModal(false);
    } else {
      setShowLoginModal(true);
    }
  }, [user, isAuthenticated]);

  // Cleanup collaboration on unmount
  useEffect(() => {
    return () => {
      collaborationService.disconnect();
    };
  }, []);

  return (
    <BrowserRouter>
      {isAuthenticated ? (
        <AuthenticatedRoutes />
      ) : (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              CHK Law Practice Management
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Please log in to access the system
            </p>
          </div>
        </div>
      )}

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </BrowserRouter>
  );
}

export function AuthenticatedApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <TooltipProvider>
          <Sonner />
          <AppContent />
        </TooltipProvider>
      </StoreProvider>
    </QueryClientProvider>
  );
}
