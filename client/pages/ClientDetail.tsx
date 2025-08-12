import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Mail,
  Phone,
  Building,
  Calendar,
  FileText,
  DollarSign,
  Star,
  CheckCircle,
  AlertTriangle,
  User,
  MapPin,
  Clock,
  Activity,
  Plus,
  Eye,
  MoreHorizontal,
  Save,
  MessageSquare,
  Send,
  Share2,
  Download,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Client, Case } from "@/lib/dataStore";

const TEAM_MEMBERS = ["Claire H. Kim", "Kyana", "Adrianna", "Itzel", "Brad"];

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();

  // Early return if no ID to prevent crashes
  if (!id) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Invalid Client ID</h3>
          <p className="text-gray-500 mb-4">
            No client ID provided in the URL.
          </p>
          <Button onClick={() => navigate("/clients")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Clients
          </Button>
        </div>
      </div>
    );
  }

  const [client, setClient] = useState<Client | null>(null);
  const [clientCases, setClientCases] = useState<Case[]>([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [editableClient, setEditableClient] = useState<Partial<Client>>({});

  useEffect(() => {
    const loadClientData = async () => {
      if (!id) return;

      setLoading(true);
      try {
        // Load client details
        const clientData = await currentStore.getClient(id);
        if (!clientData) {
          setError("Client not found");
          return;
        }

        // Ensure client has required properties to prevent crashes
        const safeClientData = {
          ...clientData,
          firstName: clientData.firstName || "",
          lastName: clientData.lastName || "",
          fullName:
            clientData.fullName ||
            clientData.firstName + " " + clientData.lastName ||
            "Unknown Client",
          email: clientData.email || "",
          phone: clientData.phone || "",
          status: clientData.status || "active",
        };

        setClient(safeClientData);
        setEditableClient(safeClientData);

        // Load client's cases
        const allCases = await currentStore.getCases();
        const relatedCases = allCases.filter(
          (case_) =>
            case_.clientId === id || case_.clientName === clientData.fullName,
        );
        setClientCases(relatedCases);

        // Load client's documents
        const allDocuments = await currentStore.getDocuments();
        const clientDocuments = allDocuments.filter(
          (doc) => doc.clientId === id,
        );
        setDocuments(clientDocuments);
      } catch (error) {
        console.error("Error loading client data:", error);
        setError("Failed to load client data");
      } finally {
        setLoading(false);
      }
    };

    loadClientData();
  }, [id, currentStore]);

  const handleSaveClient = async () => {
    if (!client?.id) return;

    try {
      console.log("Saving client changes:", editableClient);
      const updatedClient = await currentStore.updateClient(
        client.id,
        editableClient,
      );

      if (!updatedClient) {
        throw new Error("Failed to update client");
      }

      setClient(updatedClient);
      setEditableClient(updatedClient);
      setIsEditing(false);

      console.log("Client saved successfully");
    } catch (error) {
      console.error("Error saving client:", error);
      alert("Failed to save client changes");
    }
  };

  const handleCancelEdit = () => {
    setEditableClient(client || {});
    setIsEditing(false);
  };

  const handleEditableChange = (field: keyof Client, value: any) => {
    setEditableClient((prev) => ({ ...prev, [field]: value }));
  };

  const handleContactClient = (method: "email" | "phone") => {
    if (method === "email" && client?.email) {
      window.open(`mailto:${client.email}?subject=Legal Services Update`);
    } else if (method === "phone" && client?.phone) {
      window.open(`tel:${client.phone}`);
    } else {
      alert(`No ${method} available for this client`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "inactive":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "prospective":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "former":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading client details...</p>
        </div>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Client not found</h3>
          <p className="text-gray-500 mb-4">
            {error ||
              "The client you're looking for doesn't exist or has been moved."}
          </p>
          <Button onClick={() => navigate("/clients")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Clients
          </Button>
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
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/clients")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg">
                    {client.firstName?.[0] || client.fullName?.[0] || "C"}
                    {client.lastName?.[0] || client.fullName?.[1] || "L"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {client.fullName}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={getStatusColor(client.status)}>
                      {client.status}
                    </Badge>
                    <Badge variant="outline">{client.clientType}</Badge>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleContactClient("email")}
              >
                <Mail className="h-4 w-4 mr-2" />
                Email
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleContactClient("phone")}
              >
                <Phone className="h-4 w-4 mr-2" />
                Call
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              {!isEditing ? (
                <Button onClick={() => setIsEditing(true)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Client
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleCancelEdit}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveClient}>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    First Name
                  </label>
                  {isEditing ? (
                    <Input
                      value={editableClient.firstName || ""}
                      onChange={(e) =>
                        handleEditableChange("firstName", e.target.value)
                      }
                      className="mt-1"
                    />
                  ) : (
                    <div className="font-medium">{client.firstName}</div>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Last Name
                  </label>
                  {isEditing ? (
                    <Input
                      value={editableClient.lastName || ""}
                      onChange={(e) =>
                        handleEditableChange("lastName", e.target.value)
                      }
                      className="mt-1"
                    />
                  ) : (
                    <div className="font-medium">{client.lastName}</div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Email
                  </label>
                  {isEditing ? (
                    <Input
                      type="email"
                      value={editableClient.email || ""}
                      onChange={(e) =>
                        handleEditableChange("email", e.target.value)
                      }
                      className="mt-1"
                    />
                  ) : (
                    <div className="font-medium flex items-center gap-2">
                      {client.email}
                      {client.email && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleContactClient("email")}
                        >
                          <Mail className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Phone
                  </label>
                  {isEditing ? (
                    <Input
                      value={editableClient.phone || ""}
                      onChange={(e) =>
                        handleEditableChange("phone", e.target.value)
                      }
                      className="mt-1"
                    />
                  ) : (
                    <div className="font-medium flex items-center gap-2">
                      {client.phone}
                      {client.phone && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleContactClient("phone")}
                        >
                          <Phone className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="space-y-4 pt-4 border-t">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Date of Birth
                    </label>
                    <Input
                      type="date"
                      value={editableClient.dateOfBirth || ""}
                      onChange={(e) =>
                        handleEditableChange("dateOfBirth", e.target.value)
                      }
                      className="mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Status
                      </label>
                      <select
                        value={editableClient.status || client.status}
                        onChange={(e) =>
                          handleEditableChange("status", e.target.value)
                        }
                        className="w-full mt-1 p-2 border rounded text-sm"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="prospective">Prospective</option>
                        <option value="former">Former</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Client Type
                      </label>
                      <select
                        value={editableClient.clientType || client.clientType}
                        onChange={(e) =>
                          handleEditableChange("clientType", e.target.value)
                        }
                        className="w-full mt-1 p-2 border rounded text-sm"
                      >
                        <option value="individual">Individual</option>
                        <option value="corporate">Corporate</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Assigned Attorney
                    </label>
                    <select
                      value={
                        editableClient.assignedAttorney ||
                        client.assignedAttorney
                      }
                      onChange={(e) =>
                        handleEditableChange("assignedAttorney", e.target.value)
                      }
                      className="w-full mt-1 p-2 border rounded text-sm"
                    >
                      {TEAM_MEMBERS.map((member) => (
                        <option key={member} value={member}>
                          {member}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Notes
                    </label>
                    <Textarea
                      value={editableClient.notes || ""}
                      onChange={(e) =>
                        handleEditableChange("notes", e.target.value)
                      }
                      className="mt-1"
                      rows={3}
                      placeholder="Client notes and additional information..."
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cases */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Cases ({clientCases.length})
                </div>
                <Button size="sm" onClick={() => navigate("/cases/new")}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Case
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {clientCases.length > 0 ? (
                <div className="space-y-3">
                  {clientCases.map((case_) => (
                    <Card
                      key={case_.id}
                      className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => navigate(`/cases/${case_.id}`)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{case_.caseTitle}</h4>
                          <p className="text-sm text-muted-foreground">
                            {case_.type?.toUpperCase()} •{" "}
                            {case_.assignedAttorney}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{case_.status}</Badge>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <div className="text-sm">No cases yet</div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    onClick={() => navigate("/cases/new")}
                  >
                    Create First Case
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Documents ({documents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-2 border rounded"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-blue-500" />
                        <div>
                          <div className="font-medium text-sm">{doc.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {doc.fileName} • {(doc.fileSize / 1024).toFixed(1)}{" "}
                            KB
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <div className="text-sm">No documents uploaded</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleContactClient("email")}
              >
                <Mail className="h-4 w-4 mr-2" />
                Send Email
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleContactClient("phone")}
              >
                <Phone className="h-4 w-4 mr-2" />
                Call Client
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <MessageSquare className="h-4 w-4 mr-2" />
                Send Message
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate("/cases/new")}
              >
                <Plus className="h-4 w-4 mr-2" />
                New Case
              </Button>
            </CardContent>
          </Card>

          {/* Client Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Client Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Total Cases
                </span>
                <span className="font-medium">{client.totalCases}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Total Billed
                </span>
                <span className="font-medium">
                  ${client.totalBilled.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Outstanding
                </span>
                <span className="font-medium text-red-600">
                  ${client.outstandingBalance.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Last Contact
                </span>
                <span className="font-medium text-sm">
                  {new Date(client.lastContact).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Client Since
                </span>
                <span className="font-medium text-sm">
                  {new Date(client.createdDate).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Activity className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <div className="text-sm">No recent activity</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
