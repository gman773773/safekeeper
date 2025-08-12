import { Toaster } from "@/components/ui/toaster";
import React, { useState, useEffect } from "react";
import { AuthenticatedApp } from "./components/AuthenticatedApp";
import { PasswordProtection } from "./components/PasswordProtection";
import { AuthenticatedHeader } from "./components/AuthenticatedHeader";

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is already authenticated on app load
  useEffect(() => {
    const authStatus = localStorage.getItem("chk-law-authenticated");
    setIsAuthenticated(authStatus === "true");
    setIsLoading(false);
  }, []);

  const handleAuthenticate = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster />
      {isAuthenticated ? (
        <>
          <AuthenticatedHeader onLogout={handleLogout} />
          <AuthenticatedApp />
        </>
      ) : (
        <PasswordProtection onAuthenticate={handleAuthenticate} />
      )}
    </>
  );
};

export default App;
