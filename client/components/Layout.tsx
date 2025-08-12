import React, { useState } from "react";
import { Header } from "./ui/Header";
import { Sidebar } from "./ui/Sidebar";
import EnhancedGlobalBanner from "./EnhancedGlobalBanner";
import { PresenceIndicator } from "./PresenceIndicator";
import { ConnectivityError } from "./ConnectivityError";
import { useStoreOrFallback } from "@/lib/storeContext";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showConnectivityError, setShowConnectivityError] = useState(true);
  const { connectionStatus, toggleMode } = useStoreOrFallback();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleRetryConnection = async () => {
    console.log("🔄 Retrying Supabase connection...");
    toggleMode(); // This will trigger a reconnection attempt
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onMenuToggle={toggleSidebar} isSidebarOpen={isSidebarOpen} />
      <EnhancedGlobalBanner />
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      {/* Connectivity Error Notification */}
      {connectionStatus === "failed" && showConnectivityError && (
        <div className="lg:pl-64 pt-16 px-4 pb-4">
          <ConnectivityError
            onRetry={handleRetryConnection}
            onDismiss={() => setShowConnectivityError(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <main className="lg:pl-64 pt-16 min-h-[calc(100vh-4rem)]">
        <div className="h-full relative">
          {children}

          {/* Floating Presence Indicator */}
          <div className="fixed bottom-4 right-4 z-40">
            <PresenceIndicator />
          </div>
        </div>
      </main>
    </div>
  );
}
