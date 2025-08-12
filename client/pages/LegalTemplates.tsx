import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Copy,
  Edit,
  Eye,
  Star,
  Folder,
  Clock,
  User,
  Tag,
  Grid,
  List,
  Gavel,
  Scale,
  Shield,
  AlertTriangle,
  CheckCircle,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/ui/MetricCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DataTable, TableActions } from "@/components/ui/DataTable";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface Template {
  id: string;
  name: string;
  description: string;
  category:
    | "motion-to-vacate"
    | "contracts"
    | "pleadings"
    | "discovery"
    | "appeals"
    | "general";
  subcategory?: string;
  type: "word" | "pdf" | "form" | "letter";
  tags: string[];
  createdBy: string;
  createdDate: string;
  lastModified: string;
  lastUsed?: string;
  usage: number;
  isFavorite: boolean;
  isActive: boolean;
  fileSize: string;
  variables: string[];
  jurisdiction?: string;
  practiceArea: string;
}

export default function LegalTemplates() {
  const [selectedTab, setSelectedTab] = useState<
    "browse" | "favorites" | "recent" | "custom"
  >("browse");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);

  useEffect(() => {
    // Initialize with comprehensive template data
    setTemplates([
      {
        id: "TEMP-001",
        name: "Motion to Vacate - IDCO Standard",
        description:
          "Standard motion to vacate conviction for Illinois Department of Corrections cases",
        category: "motion-to-vacate",
        subcategory: "idco",
        type: "word",
        tags: ["motion", "vacate", "idco", "conviction", "post-conviction"],
        createdBy: "Sarah Martinez",
        createdDate: "2024-01-01",
        lastModified: "2024-01-12",
        lastUsed: "2024-01-12",
        usage: 89,
        isFavorite: true,
        isActive: true,
        fileSize: "45 KB",
        variables: [
          "client_name",
          "case_number",
          "conviction_date",
          "charges",
          "idoc_number",
          "facility",
        ],
        jurisdiction: "Illinois",
        practiceArea: "Criminal Defense",
      },
      {
        id: "TEMP-002",
        name: "Motion to Vacate - Private Client",
        description:
          "Comprehensive motion to vacate for private practice clients with detailed legal arguments",
        category: "motion-to-vacate",
        subcategory: "private",
        type: "word",
        tags: ["motion", "vacate", "private", "conviction", "criminal"],
        createdBy: "John Anderson",
        createdDate: "2024-01-05",
        lastModified: "2024-01-10",
        lastUsed: "2024-01-11",
        usage: 67,
        isFavorite: true,
        isActive: true,
        fileSize: "67 KB",
        variables: [
          "client_name",
          "case_number",
          "conviction_date",
          "charges",
          "court_name",
          "legal_basis",
        ],
        jurisdiction: "Illinois",
        practiceArea: "Criminal Defense",
      },
      {
        id: "TEMP-003",
        name: "Client Retainer Agreement",
        description: "Standard retainer agreement for criminal defense cases",
        category: "contracts",
        subcategory: "retainer",
        type: "word",
        tags: ["retainer", "agreement", "contract", "criminal"],
        createdBy: "Legal Team",
        createdDate: "2023-12-15",
        lastModified: "2024-01-08",
        lastUsed: "2024-01-12",
        usage: 134,
        isFavorite: false,
        isActive: true,
        fileSize: "23 KB",
        variables: [
          "client_name",
          "attorney_name",
          "case_type",
          "retainer_amount",
          "hourly_rate",
        ],
        jurisdiction: "Illinois",
        practiceArea: "General",
      },
      {
        id: "TEMP-004",
        name: "Discovery Request - Criminal",
        description: "Comprehensive discovery request for criminal cases",
        category: "discovery",
        subcategory: "request",
        type: "word",
        tags: ["discovery", "request", "criminal", "evidence"],
        createdBy: "Maria Garcia",
        createdDate: "2024-01-03",
        lastModified: "2024-01-09",
        usage: 43,
        isFavorite: false,
        isActive: true,
        fileSize: "38 KB",
        variables: [
          "defendant_name",
          "case_number",
          "charges",
          "prosecutor",
          "court_name",
        ],
        jurisdiction: "Illinois",
        practiceArea: "Criminal Defense",
      },
      {
        id: "TEMP-005",
        name: "Sentencing Memorandum",
        description: "Template for sentencing memorandums in criminal cases",
        category: "pleadings",
        subcategory: "sentencing",
        type: "word",
        tags: ["sentencing", "memorandum", "mitigation", "criminal"],
        createdBy: "John Anderson",
        createdDate: "2023-12-20",
        lastModified: "2024-01-07",
        usage: 28,
        isFavorite: true,
        isActive: true,
        fileSize: "52 KB",
        variables: [
          "defendant_name",
          "case_background",
          "mitigation_factors",
          "recommended_sentence",
        ],
        jurisdiction: "Illinois",
        practiceArea: "Criminal Defense",
      },
      {
        id: "TEMP-006",
        name: "Appeal Notice Template",
        description: "Notice of appeal for criminal convictions",
        category: "appeals",
        subcategory: "notice",
        type: "form",
        tags: ["appeal", "notice", "criminal", "conviction"],
        createdBy: "Sarah Martinez",
        createdDate: "2024-01-02",
        lastModified: "2024-01-11",
        usage: 15,
        isFavorite: false,
        isActive: true,
        fileSize: "12 KB",
        variables: [
          "appellant_name",
          "case_number",
          "conviction_date",
          "sentence",
          "grounds",
        ],
        jurisdiction: "Illinois",
        practiceArea: "Criminal Appeals",
      },
    ]);
  }, []);

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase()),
      );

    const matchesCategory =
      selectedCategory === "all" || template.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getTabTemplates = (tab: string) => {
    switch (tab) {
      case "favorites":
        return filteredTemplates.filter((t) => t.isFavorite);
      case "recent":
        return filteredTemplates
          .filter((t) => t.lastUsed)
          .sort(
            (a, b) =>
              new Date(b.lastUsed!).getTime() - new Date(a.lastUsed!).getTime(),
          );
      case "custom":
        return filteredTemplates.filter((t) => t.createdBy !== "Legal Team");
      default:
        return filteredTemplates.sort((a, b) => b.usage - a.usage);
    }
  };

  const displayTemplates = getTabTemplates(selectedTab);

  const metrics = {
    totalTemplates: templates.length,
    favoriteTemplates: templates.filter((t) => t.isFavorite).length,
    customTemplates: templates.filter((t) => t.createdBy !== "Legal Team")
      .length,
    totalUsage: templates.reduce((sum, t) => sum + t.usage, 0),
    motionTemplates: templates.filter((t) => t.category === "motion-to-vacate")
      .length,
    recentlyUsed: templates.filter(
      (t) =>
        t.lastUsed &&
        new Date(t.lastUsed) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    ).length,
  };

  const categories = [
    {
      value: "all",
      label: "All Categories",
      icon: Folder,
      count: templates.length,
    },
    {
      value: "motion-to-vacate",
      label: "Motion to Vacate",
      icon: Gavel,
      count: templates.filter((t) => t.category === "motion-to-vacate").length,
    },
    {
      value: "contracts",
      label: "Contracts",
      icon: FileText,
      count: templates.filter((t) => t.category === "contracts").length,
    },
    {
      value: "pleadings",
      label: "Pleadings",
      icon: Scale,
      count: templates.filter((t) => t.category === "pleadings").length,
    },
    {
      value: "discovery",
      label: "Discovery",
      icon: Search,
      count: templates.filter((t) => t.category === "discovery").length,
    },
    {
      value: "appeals",
      label: "Appeals",
      icon: Shield,
      count: templates.filter((t) => t.category === "appeals").length,
    },
    {
      value: "general",
      label: "General",
      icon: FileText,
      count: templates.filter((t) => t.category === "general").length,
    },
  ];

  const getCategoryIcon = (category: string) => {
    const categoryData = categories.find((c) => c.value === category);
    return categoryData?.icon || FileText;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "word":
        return <FileText className="h-4 w-4 text-blue-600" />;
      case "pdf":
        return <FileText className="h-4 w-4 text-red-600" />;
      case "form":
        return <FileText className="h-4 w-4 text-green-600" />;
      case "letter":
        return <FileText className="h-4 w-4 text-purple-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const tableColumns = [
    {
      key: "name",
      label: "Template Name",
      sortable: true,
      render: (value: string, row: Template) => (
        <div className="flex items-center gap-3">
          {getTypeIcon(row.type)}
          <div>
            <div className="font-medium">{value}</div>
            <div className="text-sm text-muted-foreground">
              {row.description}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      sortable: true,
      render: (value: string, row: Template) => {
        const Icon = getCategoryIcon(value);
        return (
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4" />
            <span className="capitalize">{value.replace("-", " ")}</span>
            {row.subcategory && (
              <Badge variant="outline" className="text-xs">
                {row.subcategory}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: "usage",
      label: "Usage",
      sortable: true,
      render: (value: number) => <span className="font-medium">{value}</span>,
    },
    {
      key: "lastUsed",
      label: "Last Used",
      sortable: true,
      render: (value: string) => (
        <span className="text-sm">
          {value ? new Date(value).toLocaleDateString() : "Never"}
        </span>
      ),
    },
    {
      key: "createdBy",
      label: "Created By",
      sortable: true,
    },
  ];

  const toggleFavorite = (templateId: string) => {
    setTemplates((prev) =>
      prev.map((t) =>
        t.id === templateId ? { ...t, isFavorite: !t.isFavorite } : t,
      ),
    );
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Legal Templates & Automation
          </h1>
          <p className="text-muted-foreground mt-2">
            Streamlined document creation and legal form management with smart
            automation.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import Template
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Manage Categories
          </Button>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Template</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 p-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-2">
                    Template Creation
                  </h3>
                  <p className="text-muted-foreground">
                    Upload a document or create a new template from scratch with
                    smart variable detection and auto-population capabilities.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-6 border rounded-lg text-center hover:bg-muted/50 cursor-pointer">
                    <Upload className="h-8 w-8 mx-auto mb-3 text-primary" />
                    <h4 className="font-medium mb-2">Upload Document</h4>
                    <p className="text-sm text-muted-foreground">
                      Upload Word, PDF, or other document files
                    </p>
                  </div>
                  <div className="p-6 border rounded-lg text-center hover:bg-muted/50 cursor-pointer">
                    <Edit className="h-8 w-8 mx-auto mb-3 text-primary" />
                    <h4 className="font-medium mb-2">Create from Scratch</h4>
                    <p className="text-sm text-muted-foreground">
                      Start with a blank template and add variables
                    </p>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
        <MetricCard
          title="Total Templates"
          value={metrics.totalTemplates}
          icon={<FileText className="h-6 w-6" />}
        />
        <MetricCard
          title="Motion Templates"
          value={metrics.motionTemplates}
          icon={<Gavel className="h-6 w-6" />}
          variant="success"
        />
        <MetricCard
          title="Favorites"
          value={metrics.favoriteTemplates}
          icon={<Star className="h-6 w-6" />}
        />
        <MetricCard
          title="Custom Templates"
          value={metrics.customTemplates}
          icon={<User className="h-6 w-6" />}
        />
        <MetricCard
          title="Total Usage"
          value={metrics.totalUsage}
          icon={<Eye className="h-6 w-6" />}
        />
        <MetricCard
          title="Recently Used"
          value={metrics.recentlyUsed}
          icon={<Clock className="h-6 w-6" />}
          variant="success"
        />
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex-1 min-w-[300px] max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                <div className="flex items-center gap-2">
                  <category.icon className="h-4 w-4" />
                  {category.label} ({category.count})
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "table" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("table")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
        {[
          {
            id: "browse",
            label: `All Templates (${filteredTemplates.length})`,
          },
          {
            id: "favorites",
            label: `Favorites (${metrics.favoriteTemplates})`,
          },
          { id: "recent", label: "Recently Used" },
          { id: "custom", label: `My Templates (${metrics.customTemplates})` },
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

      {/* Templates Display */}
      {viewMode === "grid" ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayTemplates.map((template) => {
            const Icon = getCategoryIcon(template.category);
            return (
              <div
                key={template.id}
                className="group rounded-lg border bg-card p-6 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm line-clamp-1">
                        {template.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {template.type.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleFavorite(template.id)}
                    className="h-8 w-8 p-0"
                  >
                    <Star
                      className={`h-4 w-4 ${template.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
                    />
                  </Button>
                </div>

                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {template.description}
                </p>

                <div className="flex flex-wrap gap-1 mb-4">
                  {template.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {template.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{template.tags.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="space-y-2 mb-4 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Usage:</span>
                    <span className="font-medium">{template.usage}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Size:</span>
                    <span>{template.fileSize}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Variables:</span>
                    <span>{template.variables.length}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" className="flex-1">
                    <Eye className="h-4 w-4 mr-2" />
                    Use Template
                  </Button>
                  <Button variant="outline" size="sm">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <DataTable
          columns={tableColumns}
          data={displayTemplates}
          searchable={false}
          filterable={false}
          actions={(row) => (
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleFavorite(row.id)}
              >
                <Star
                  className={`h-4 w-4 ${row.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
                />
              </Button>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          )}
        />
      )}
    </div>
  );
}
