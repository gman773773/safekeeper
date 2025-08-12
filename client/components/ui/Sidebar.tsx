import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BarChart3,
  FolderOpen,
  Users,
  FileText,
  CheckSquare,
  Calendar,
  Scale,
  Gavel,
  Shield,
  ChevronRight,
  ChevronDown,
  Home,
  Settings,
  HelpCircle,
  Briefcase,
  Database,
} from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavigationItem {
  name: string;
  href: string;
  icon: any;
  current?: boolean;
  children?: NavigationItem[];
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState<string[]>([
    "motion-to-vacate",
  ]);

  const toggleSection = (sectionName: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionName)
        ? prev.filter((s) => s !== sectionName)
        : [...prev, sectionName],
    );
  };

  const navigation: NavigationItem[] = [
    {
      name: "Dashboard",
      href: "/",
      icon: Home,
    },
    {
      name: "Case Management",
      href: "/cases",
      icon: FolderOpen,
    },
    {
      name: "Other Cases",
      href: "/other-cases",
      icon: Briefcase,
    },
    {
      name: "Client Management",
      href: "/clients",
      icon: Users,
    },
    {
      name: "Tasks & Deadlines",
      href: "/tasks",
      icon: CheckSquare,
    },
    {
      name: "Calendar",
      href: "/calendar",
      icon: Calendar,
    },
    {
      name: "Document Management",
      href: "/documents",
      icon: FileText,
    },
    {
      name: "Analytics",
      href: "/analytics",
      icon: BarChart3,
    },
    {
      name: "Legal Templates",
      href: "/templates",
      icon: Scale,
    },
  ];

  const motionToVacateSection = {
    name: "Motion to Vacate",
    icon: Gavel,
    children: [
      {
        name: "IDCO",
        href: "/motion-to-vacate/idco",
        icon: Shield,
      },
      {
        name: "Private",
        href: "/motion-to-vacate/private",
        icon: Scale,
      },
    ],
  };

  const bottomNavigation = [
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
    },
    {
      name: "Help & Support",
      href: "/support",
      icon: HelpCircle,
    },
  ];

  const isActiveLink = (href: string) => {
    if (href === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-40"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 transform border-r bg-sidebar text-sidebar-foreground transition-transform duration-200 ease-in-out lg:translate-x-0 z-50",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col">
          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {/* Main Navigation */}
            <div className="space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActiveLink(item.href)
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                  )}
                  onClick={() => window.innerWidth < 1024 && onClose?.()}
                >
                  <item.icon
                    className={cn(
                      "mr-3 h-5 w-5 shrink-0",
                      isActiveLink(item.href)
                        ? "text-sidebar-primary"
                        : "text-sidebar-foreground/70",
                    )}
                  />
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Motion to Vacate Section */}
            <div className="pt-4">
              <div className="mb-2">
                <Button
                  variant="ghost"
                  className="w-full justify-between px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent/50"
                  onClick={() => toggleSection("motion-to-vacate")}
                >
                  <div className="flex items-center">
                    <motionToVacateSection.icon className="mr-3 h-5 w-5 shrink-0 text-sidebar-foreground/70" />
                    {motionToVacateSection.name}
                  </div>
                  {expandedSections.includes("motion-to-vacate") ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {expandedSections.includes("motion-to-vacate") && (
                <div className="ml-4 space-y-1">
                  {motionToVacateSection.children.map((child) => (
                    <Link
                      key={child.name}
                      to={child.href}
                      className={cn(
                        "group flex items-center rounded-lg px-3 py-2 text-sm transition-colors",
                        isActiveLink(child.href)
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                      )}
                      onClick={() => window.innerWidth < 1024 && onClose?.()}
                    >
                      <child.icon
                        className={cn(
                          "mr-3 h-4 w-4 shrink-0",
                          isActiveLink(child.href)
                            ? "text-sidebar-primary"
                            : "text-sidebar-foreground/70",
                        )}
                      />
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Bottom Navigation */}
          <div className="border-t border-sidebar-border p-4">
            <div className="space-y-1">
              {bottomNavigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActiveLink(item.href)
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                  )}
                  onClick={() => window.innerWidth < 1024 && onClose?.()}
                >
                  <item.icon
                    className={cn(
                      "mr-3 h-5 w-5 shrink-0",
                      isActiveLink(item.href)
                        ? "text-sidebar-primary"
                        : "text-sidebar-foreground/70",
                    )}
                  />
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
