import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  Building,
  MapPin,
  Calendar,
  FileText,
  DollarSign,
  Star,
  Eye,
  Edit,
  MoreHorizontal,
  ChevronLeft,
  Filter,
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Client, Case } from "@/lib/dataStore";

export default function ClientsManagement() {
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();

  const [clients, setClients] = useState<Client[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [clientsData, casesData] = await Promise.all([
          currentStore.getClients(),
          currentStore.getCases(),
        ]);
        setClients(clientsData);
        setCases(casesData);
      } catch (error) {
        console.error("Error loading data:", error);
        setClients([]);
        setCases([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentStore]);

  // Get cases for a specific client
  const getClientCases = (clientId: string) => {
    return cases.filter((case_) => case_.clientId === clientId);
  };

  // Filter clients
  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      !searchTerm ||
      [
        client.firstName,
        client.lastName,
        client.fullName,
        client.email,
        client.phone,
      ].some((field) =>
        field?.toLowerCase().includes(searchTerm.toLowerCase()),
      );

    const matchesStatus =
      statusFilter === "all" || client.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "inactive":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "prospective":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getClientTierColor = (tier?: string) => {
    switch (tier) {
      case "platinum":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "premium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "standard":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getClientTierIcon = (tier?: string) => {
    switch (tier) {
      case "platinum":
        return <Star className="h-3 w-3 fill-current" />;
      case "premium":
        return <Star className="h-3 w-3" />;
      default:
        return null;
    }
  };

  // Calculate client metrics
  const clientMetrics = {
    totalClients: clients.length,
    activeClients: clients.filter((c) => c.status === "active").length,
    prospectiveClients: clients.filter((c) => c.status === "prospective")
      .length,
    premiumClients: clients.filter(
      (c) => c.clientTier === "premium" || c.clientTier === "platinum",
    ).length,
    totalRevenue: clients.reduce((sum, c) => sum + (c.totalBilled || 0), 0),
    avgClientValue:
      clients.length > 0
        ? clients.reduce((sum, c) => sum + (c.totalBilled || 0), 0) /
          clients.length
        : 0,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading client data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Client Management
                </h1>
                <p className="text-sm text-gray-500">
                  Manage clients, track cases, and monitor relationships
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <BarChart3 className="h-4 w-4 mr-2" />
                Reports
              </Button>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Client
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6 space-y-6">
        {/* Client Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                Total Clients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {clientMetrics.totalClients}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {clientMetrics.prospectiveClients} prospective
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                Active Clients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {clientMetrics.activeClients}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {(
                      (clientMetrics.activeClients /
                        clientMetrics.totalClients) *
                      100
                    ).toFixed(1)}
                    % of total
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                Premium Clients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Star className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {clientMetrics.premiumClients}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    High-value clients
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="h-4 w-4 text-orange-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    ${clientMetrics.totalRevenue.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ${clientMetrics.avgClientValue.toLocaleString()} avg per
                    client
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="search"
              placeholder="Search clients by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-md bg-white text-sm"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="prospective">Prospective</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Clients List */}
        <div className="bg-white rounded-lg border">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">
                Clients ({filteredClients.length})
              </h3>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>

            {filteredClients.length > 0 ? (
              <div className="space-y-4">
                {filteredClients.map((client) => {
                  const clientCases = getClientCases(client.id);
                  const activeCases = clientCases.filter(
                    (c) => c.status === "active",
                  ).length;
                  const totalCases = clientCases.length;

                  return (
                    <div
                      key={client.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-all cursor-pointer"
                      onClick={() => navigate(`/clients/${client.id}`)}
                    >
                      <div className="flex items-start justify-between">
                        {/* Client Info */}
                        <div className="flex items-start gap-4 flex-1">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback>
                              {client.firstName?.[0]}
                              {client.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>

                          <div className="flex-1 space-y-3">
                            {/* Name and Tier */}
                            <div>
                              <div className="flex items-center gap-3">
                                <h4 className="font-semibold text-lg">
                                  {client.firstName} {client.lastName}
                                </h4>
                                {client.clientTier && (
                                  <div className="flex items-center gap-1">
                                    {getClientTierIcon(client.clientTier)}
                                    <Badge
                                      className={getClientTierColor(
                                        client.clientTier,
                                      )}
                                    >
                                      {client.clientTier}
                                    </Badge>
                                  </div>
                                )}
                                <Badge
                                  className={getStatusColor(client.status)}
                                >
                                  {client.status}
                                </Badge>
                              </div>
                              <p className="text-gray-600">
                                {client.clientType}
                              </p>
                            </div>

                            {/* Contact Info */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <span>{client.email}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-gray-400" />
                                <span>{client.phone}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span>
                                  Last contact:{" "}
                                  {client.lastContact
                                    ? new Date(
                                        client.lastContact,
                                      ).toLocaleDateString()
                                    : "Never"}
                                </span>
                              </div>
                            </div>

                            {/* Case Summary */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500">
                                  Total Cases
                                </span>
                                <div className="font-medium">{totalCases}</div>
                              </div>
                              <div>
                                <span className="text-gray-500">
                                  Active Cases
                                </span>
                                <div className="font-medium text-green-600">
                                  {activeCases}
                                </div>
                              </div>
                              <div>
                                <span className="text-gray-500">
                                  Total Billed
                                </span>
                                <div className="font-medium">
                                  ${(client.totalBilled || 0).toLocaleString()}
                                </div>
                              </div>
                              <div>
                                <span className="text-gray-500">
                                  Outstanding
                                </span>
                                <div className="font-medium text-orange-600">
                                  $
                                  {(
                                    client.outstandingBalance || 0
                                  ).toLocaleString()}
                                </div>
                              </div>
                            </div>

                            {/* Recent Cases */}
                            {clientCases.length > 0 && (
                              <div>
                                <span className="text-sm text-gray-500">
                                  Recent Cases:
                                </span>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {clientCases.slice(0, 3).map((case_) => (
                                    <Badge
                                      key={case_.id}
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {case_.caseTitle}
                                    </Badge>
                                  ))}
                                  {clientCases.length > 3 && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      +{clientCases.length - 3} more
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col items-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Handle edit
                            }}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>

                          {client.outstandingBalance &&
                            client.outstandingBalance > 0 && (
                              <div className="flex items-center gap-1 text-orange-600">
                                <AlertTriangle className="h-4 w-4" />
                                <span className="text-xs font-medium">
                                  Payment Due
                                </span>
                              </div>
                            )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2 text-gray-900">
                  {searchTerm ? "No clients found" : "No clients added yet"}
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm
                    ? "Try adjusting your search criteria."
                    : "Start by adding your first client to the system."}
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Client
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
