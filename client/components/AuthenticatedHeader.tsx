import React from "react";
import { LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AuthenticatedHeaderProps {
  onLogout: () => void;
}

export function AuthenticatedHeader({ onLogout }: AuthenticatedHeaderProps) {
  const handleLogout = () => {
    const confirmed = window.confirm("Are you sure you want to log out?");
    if (confirmed) {
      localStorage.removeItem("chk-law-authenticated");
      onLogout();
    }
  };

  return (
    <div className="fixed top-0 right-0 z-50 p-4">
      <Button
        onClick={handleLogout}
        variant="outline"
        size="sm"
        className="bg-white/90 backdrop-blur-sm border-gray-200 hover:bg-gray-50 shadow-sm"
      >
        <LogOut className="h-4 w-4 mr-2" />
        Logout
      </Button>
    </div>
  );
}
