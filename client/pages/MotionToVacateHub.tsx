import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  Scale,
  BarChart3,
  Users,
  FileText,
  TrendingUp,
  Plus,
  Filter,
  Download,
  Calendar,
  Clock,
  Search,
  AlertTriangle,
  CheckCircle,
  Eye,
} from "lucide-react";
import { MetricCard } from "@/components/ui/MetricCard";
import { Button } from "@/components/ui/button";
import { DataTable, TableActions } from "@/components/ui/DataTable";
import { CaseCard } from "@/components/ui/CaseCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CaseCreationModal } from "@/components/ui/CaseCreationModal";
import { dataStore, Case } from "@/lib/dataStore";

export default function MotionToVacateHub() {
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [selectedTab, setSelectedTab] = useState<
    "overview" | "cases" | "analytics"
  >("overview");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createCaseType, setCreateCaseType] = useState<
    "idco" | "private" | "general"
  >("general");
  const [allCases, setAllCases] = useState<Case[]>([]);
  const [motionCases, setMotionCases] = useState<Case[]>([]);

  useEffect(() => {
    // Get initial data
    const cases = dataStore.getCases();
    setAllCases(cases);

    // Filter motion to vacate cases (IDCO and private types)
    const motions = cases.filter(
      (c) => c.type === "idco" || c.type === "private",
    );
    setMotionCases(motions);

    // Subscribe to case updates
    const unsubscribe = dataStore.subscribeToCases((updatedCases) => {
      setAllCases(updatedCases);
      const motions = updatedCases.filter(
        (c) => c.type === "idco" || c.type === "private",
      );
      setMotionCases(motions);
    });

    return unsubscribe;
  }, []);

  const idcoCases = motionCases.filter((c) => c.type === "idco");
  const privateCases = motionCases.filter((c) => c.type === "private");

  const metrics = {
    totalCases: motionCases.length,
    idcoCases: idcoCases.length,
    privateCases: privateCases.length,
    successRate: 87,
    avgProcessingTime: 45,
    pendingReviews: motionCases.filter(
      (c) => c.status === "eligibility-review" || c.status === "under-review",
    ).length,
    recentSuccesses: motionCases.filter(
      (c) => c.status === "closed-successful" || c.status === "motion-granted",
    ).length,
    monthlyRevenue: privateCases.reduce(
      (sum, c) => sum + (c.totalBilled || 0),
      0,
    ),
  };

  const tableColumns = [
    {
      key: "caseTitle",
      label: "Case Title",
      sortable: true,
      render: (value: string, row: any) => (
        <div>
          <div className="font-medium">{value}</div>
          <div className="text-sm text-muted-foreground">{row.clientName}</div>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      sortable: true,
      render: (value: string) => (
        <span className={value === "idco" ? "text-primary" : "text-legal-gold"}>
          {value === "idco" ? "IDCO Motion" : "Private Motion"}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (value: string) => <StatusBadge status={value} variant="case" />,
    },
    {
      key: "priority",
      label: "Priority",
      render: (value: string) => (
        <StatusBadge status={value} variant="deadline" />
      ),
    },
    {
      key: "nextHearing",
      label: "Next Hearing",
      sortable: true,
      render: (value: string) => {
        if (!value)
          return <span className="text-muted-foreground">Not scheduled</span>;
        const isOverdue = new Date(value) < new Date();
        return (
          <span className={isOverdue ? "text-destructive" : ""}>
            {new Date(value).toLocaleDateString()}
          </span>
        );
      },
    },
    {
      key: "assignedAttorney",
      label: "Attorney",
      sortable: true,
    },
  ];

  const recentActivity = [
    {
      id: 1,
      type: "success",
      action: "Motion granted",
      case: idcoCases[0]?.caseTitle || "Johnson v. State",
      details: "IDCO case - conviction vacated successfully",
      time: "2 hours ago",
      attorney: idcoCases[0]?.assignedAttorney || "Sarah Martinez",
    },
    {
      id: 2,
      type: "filed",
      action: "Motion filed",
      case: privateCases[0]?.caseTitle || "Williams v. State",
      details: "Private case - motion submitted to court",
      time: "5 hours ago",
      attorney: privateCases[0]?.assignedAttorney || "John Anderson",
    },
    {
      id: 3,
      type: "review",
      action: "Eligibility review completed",
      case: idcoCases[1]?.caseTitle || "Davis conviction analysis",
      details: "IDCO case - eligible for motion to vacate",
      time: "1 day ago",
      attorney: idcoCases[1]?.assignedAttorney || "Maria Garcia",
    },
    {
      id: 4,
      type: "document",
      action: "Documents uploaded",
      case: privateCases[1]?.caseTitle || "Thompson v. State",
      details: "Client provided additional evidence",
      time: "2 days ago",
      attorney: privateCases[1]?.assignedAttorney || "John Anderson",
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "filed":
        return <FileText className="h-4 w-4 text-primary" />;
      case "review":
        return <Eye className="h-4 w-4 text-warning" />;
      case "document":
        return <FileText className="h-4 w-4 text-muted-foreground" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const handleCreateCase = () => {
    setCreateCaseType("idco"); // Default to IDCO for motion to vacate
    setIsCreateModalOpen(true);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Motion to Vacate Hub
          </h1>
          <p className="text-muted-foreground mt-2">
            Specialized conviction relief and post-conviction case management.
            Syncs all IDCO and Private motion cases.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Link to="/analytics">
            <Button variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </Link>
          <Button onClick={handleCreateCase}>
            <Plus className="h-4 w-4 mr-2" />
            New Motion
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
        {[
          { id: "overview", label: "Overview" },
          { id: "cases", label: `All Cases (${motionCases.length})` },
          { id: "analytics", label: "Analytics" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id as any)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              selectedTab === tab.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content based on selected tab */}
      {selectedTab === "overview" && (
        <>
          {/* Key Metrics */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
            <MetricCard
              title="Total Cases"
              value={metrics.totalCases}
              change={{ value: 15, period: "last quarter" }}
              icon={<FileText className="h-6 w-6" />}
            />
            <MetricCard
              title="IDCO Cases"
              value={metrics.idcoCases}
              change={{ value: 8, period: "last month" }}
              icon={<Shield className="h-6 w-6" />}
              variant="success"
            />
            <MetricCard
              title="Private Cases"
              value={metrics.privateCases}
              change={{ value: 12, period: "last month" }}
              icon={<Scale className="h-6 w-6" />}
            />
            <MetricCard
              title="Success Rate"
              value={`${metrics.successRate}%`}
              change={{ value: 3, period: "last quarter" }}
              icon={<TrendingUp className="h-6 w-6" />}
              variant="success"
            />
            <MetricCard
              title="Avg Processing"
              value={`${metrics.avgProcessingTime} days`}
              change={{ value: -8, period: "last quarter" }}
              icon={<Clock className="h-6 w-6" />}
            />
            <MetricCard
              title="Pending Reviews"
              value={metrics.pendingReviews}
              change={{ value: -20, period: "last week" }}
              icon={<AlertTriangle className="h-6 w-6" />}
              variant="warning"
            />
            <MetricCard
              title="Recent Successes"
              value={metrics.recentSuccesses}
              change={{ value: 35, period: "last quarter" }}
              icon={<CheckCircle className="h-6 w-6" />}
              variant="success"
            />
            <MetricCard
              title="Monthly Revenue"
              value={`$${(metrics.monthlyRevenue / 1000).toFixed(0)}k`}
              change={{ value: 18, period: "last month" }}
              icon={<TrendingUp className="h-6 w-6" />}
              variant="success"
            />
          </div>

          {/* Dashboard Navigation */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* IDCO Dashboard */}
            <Link to="/motion-to-vacate/idco">
              <div className="group rounded-lg border bg-card p-8 shadow-sm hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">IDCO Dashboard</h2>
                    <p className="text-muted-foreground">
                      Illinois Department of Corrections cases
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Active Cases
                    </span>
                    <span className="font-semibold">{metrics.idcoCases}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Success Rate
                    </span>
                    <span className="font-semibold text-success">91%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Avg. Processing
                    </span>
                    <span className="font-semibold">38 days</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    Specialized workflow for Illinois Department of Corrections
                    cases with automated eligibility screening and conviction
                    analysis. All cases sync to Case Management.
                  </p>
                </div>
              </div>
            </Link>

            {/* Private Dashboard */}
            <Link to="/motion-to-vacate/private">
              <div className="group rounded-lg border bg-card p-8 shadow-sm hover:shadow-md transition-all cursor-pointer">
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-12 w-12 rounded-lg bg-legal-gold/10 flex items-center justify-center group-hover:bg-legal-gold/20 transition-colors">
                    <Scale className="h-6 w-6 text-legal-gold" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Private Dashboard</h2>
                    <p className="text-muted-foreground">
                      Private practice motion to vacate cases
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Active Cases
                    </span>
                    <span className="font-semibold">
                      {metrics.privateCases}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Success Rate
                    </span>
                    <span className="font-semibold text-success">82%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Avg. Revenue
                    </span>
                    <span className="font-semibold text-legal-gold">
                      $
                      {privateCases.length > 0
                        ? Math.round(
                            metrics.monthlyRevenue / privateCases.length,
                          )
                        : 0}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    High-value private client motion to vacate management with
                    enhanced client services and revenue optimization. All cases
                    sync to Case Management.
                  </p>
                </div>
              </div>
            </Link>
          </div>

          {/* Recent Activity */}
          <div className="rounded-lg border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">
                Recent Motion to Vacate Activity
              </h2>
              <Link to="/cases">
                <Button variant="outline" size="sm">
                  View All in Case Management
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  {getActivityIcon(activity.type)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">
                        {activity.action}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        • {activity.case}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {activity.details}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span>by {activity.attorney}</span>
                      <span>•</span>
                      <span>{activity.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {selectedTab === "cases" && (
        <div className="space-y-6">
          {/* Case Management Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === "grid" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  Grid
                </Button>
                <Button
                  variant={viewMode === "table" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("table")}
                >
                  Table
                </Button>
              </div>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Link to="/cases">
                <Button variant="outline" size="sm">
                  Open in Case Management
                </Button>
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {motionCases.length} motion cases
              </span>
            </div>
          </div>

          {/* Cases Display */}
          {viewMode === "grid" ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {motionCases.map((case_) => (
                <CaseCard
                  key={case_.id}
                  case={case_}
                  variant="detailed"
                  onClick={() => console.log("View case:", case_.id)}
                />
              ))}
            </div>
          ) : (
            <DataTable
              columns={tableColumns}
              data={motionCases}
              searchable={true}
              filterable={true}
              actions={(row) => (
                <TableActions
                  row={row}
                  onView={(row) => console.log("View:", row)}
                  onEdit={(row) => console.log("Edit:", row)}
                />
              )}
              onRowClick={(row) => console.log("Row clicked:", row)}
            />
          )}
        </div>
      )}

      {selectedTab === "analytics" && (
        <div className="rounded-lg border bg-card p-8 shadow-sm text-center">
          <h2 className="text-xl font-semibold mb-4">
            Motion to Vacate Analytics
          </h2>
          <p className="text-muted-foreground mb-6">
            Comprehensive analytics and reporting for motion to vacate cases
            including success rate trends, processing time analysis, revenue
            optimization, and case outcome predictions.
          </p>
          <div className="grid gap-4 md:grid-cols-3 text-left">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Success Metrics</h3>
              <p className="text-sm text-muted-foreground">
                Track success rates by case type, attorney, and conviction
                category.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Revenue Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Monitor private case revenue trends and profitability analysis.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Processing Time</h3>
              <p className="text-sm text-muted-foreground">
                Optimize case processing workflows and identify bottlenecks.
              </p>
            </div>
          </div>
          <Link to="/analytics">
            <Button className="mt-6">View Detailed Analytics</Button>
          </Link>
        </div>
      )}

      {/* Case Creation Modal */}
      <CaseCreationModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        caseType={createCaseType}
      />
    </div>
  );
}
