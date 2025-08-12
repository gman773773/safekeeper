import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Edit,
  Mail,
  Phone,
  AlertTriangle,
  User,
  Save,
  X,
  FileText,
  DollarSign,
  Building,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStoreOrFallback } from "@/lib/storeContext";
import { Client, Case } from "@/lib/dataStore";
import { ClientDetailErrorBoundary } from "@/components/ClientDetailErrorBoundary";
import { useSafeClientContactSync } from "@/hooks/useSafeContactSync";

const TEAM_MEMBERS = ["Claire H. Kim", "Kyana", "Adrianna", "Itzel", "Brad"];

function ClientDetailContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentStore } = useStoreOrFallback();

  const [client, setClient] = useState<Client | null>(null);
  const [clientCases, setClientCases] = useState<Case[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [editableClient, setEditableClient] = useState<Partial<Client>>({});

  // Contact sync functionality - safe version that prevents crashes
  const {
    updateContactFromClient,
    isReady: contactSyncReady,
    error: contactSyncError,
  } = useSafeClientContactSync(id || "", (contactData) => {
    console.log(
      "📱 Client page: Received contact update from case page",
      contactData,
    );

    // Update the client display with new contact info
    if (client) {
      const updatedClient = {
        ...client,
        email: contactData.clientEmail || client.email,
        phone: contactData.clientPhone || client.phone,
        notes: contactData.clientNotes || client.notes,
      };
      setClient(updatedClient);
      setEditableClient(updatedClient);
    }

    // Show notification to user
    alert("📞 Contact information updated from case details!");
  });

  // Early return for invalid ID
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

  useEffect(() => {
    const loadClientData = async () => {
      if (!id) return;

      setLoading(true);
      setError("");

      try {
        console.log("🔍 Loading client data for ID:", id);

        // Load client details with error handling
        let clientData: Client | null = null;
        try {
          clientData = await currentStore.getClient(id);
          console.log("📋 Client data loaded:", clientData);
        } catch (clientError) {
          console.error("❌ Error loading client:", clientError);
          setError("Failed to load client data");
          return;
        }

        if (!clientData) {
          console.warn("⚠️ No client found for ID:", id);
          setError("Client not found");
          return;
        }

        // Create safe client data with defaults
        const safeClientData: Client = {
          id: clientData.id || id,
          firstName: clientData.firstName || "",
          lastName: clientData.lastName || "",
          fullName:
            clientData.fullName ||
            (clientData.firstName && clientData.lastName
              ? `${clientData.firstName} ${clientData.lastName}`
              : clientData.firstName ||
                clientData.lastName ||
                "Unknown Client"),
          email: clientData.email || "",
          phone: clientData.phone || "",
          status: clientData.status || "active",
          clientType: clientData.clientType || "individual",
          source: clientData.source || "unknown",
          assignedAttorney: clientData.assignedAttorney || "Unassigned",
          totalCases: clientData.totalCases || 0,
          totalBilled: clientData.totalBilled || 0,
          outstandingBalance: clientData.outstandingBalance || 0,
          lastContact: clientData.lastContact || new Date().toISOString(),
          createdDate: clientData.createdDate || new Date().toISOString(),
          notes: clientData.notes || "",
          // Add any other fields with safe defaults
          ...clientData,
        };

        console.log("✅ Safe client data created:", safeClientData);
        setClient(safeClientData);
        setEditableClient(safeClientData);

        // Load related data with error handling
        try {
          console.log("🔍 Loading client cases...");
          const allCases = await currentStore.getCases();
          const relatedCases = allCases.filter(
            (case_) =>
              case_.clientId === id ||
              case_.clientName === safeClientData.fullName ||
              case_.clientName ===
                safeClientData.firstName + " " + safeClientData.lastName,
          );
          console.log("📋 Related cases found:", relatedCases.length);
          setClientCases(relatedCases);
        } catch (casesError) {
          console.error("❌ Error loading cases:", casesError);
          setClientCases([]);
        }

        try {
          console.log("🔍 Loading client documents...");
          const allDocuments = await currentStore.getDocuments();
          const clientDocuments = allDocuments.filter(
            (doc) => doc.clientId === id,
          );
          console.log("📋 Client documents found:", clientDocuments.length);
          setDocuments(clientDocuments);
        } catch (docsError) {
          console.error("❌ Error loading documents:", docsError);
          setDocuments([]);
        }
      } catch (error) {
        console.error("❌ Error in loadClientData:", error);
        setError(
          "Failed to load client data: " +
            (error instanceof Error ? error.message : String(error)),
        );
      } finally {
        setLoading(false);
      }
    };

    loadClientData();
  }, [id, currentStore]);

  const handleSaveClient = async () => {
    if (!client?.id || !editableClient) return;

    try {
      console.log("💾 Saving client changes:", editableClient);

      // Use contact sync service to update client and sync with cases
      await updateContactFromClient(editableClient);

      // Update local state
      const updatedClient = { ...client, ...editableClient };
      setClient(updatedClient);
      setEditableClient(updatedClient);
      setIsEditing(false);

      console.log("✅ Client saved successfully with contact sync");
      alert("✅ Client information saved and synced to all related cases!");
    } catch (error) {
      console.error("❌ Error saving client:", error);
      alert(
        "Failed to save client changes: " +
          (error instanceof Error ? error.message : String(error)),
      );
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
    try {
      if (method === "email" && client?.email) {
        window.open(`mailto:${client.email}?subject=Legal Services Update`);
      } else if (method === "phone" && client?.phone) {
        window.open(`tel:${client.phone}`);
      } else {
        alert(`No ${method} available for this client`);
      }
    } catch (error) {
      console.error("Error opening contact method:", error);
      alert(`Failed to open ${method} client`);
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

  // Loading state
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

  // Error state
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

  // Main render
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
                    {client.fullName || "Unknown Client"}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      className={getStatusColor(client.status || "active")}
                    >
                      {client.status || "active"}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {client.clientType || "individual"} •{" "}
                      {client.totalCases || 0} cases
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {!isEditing ? (
                <>
                  {client.email && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleContactClient("email")}
                    >
                      <Mail className="h-4 w-4 mr-2" />
                      Email
                    </Button>
                  )}
                  {client.phone && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleContactClient("phone")}
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      Call
                    </Button>
                  )}
                  <Button onClick={() => setIsEditing(true)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Client
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={handleCancelEdit}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleSaveClient}>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Client Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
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
                      <p className="text-gray-900 mt-1">
                        {client.firstName || "Not provided"}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">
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
                      <p className="text-gray-900 mt-1">
                        {client.lastName || "Not provided"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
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
                      <p className="text-gray-900 mt-1">
                        {client.email || "Not provided"}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">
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
                      <p className="text-gray-900 mt-1">
                        {client.phone || "Not provided"}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Notes
                  </label>
                  {isEditing ? (
                    <Textarea
                      value={editableClient.notes || ""}
                      onChange={(e) =>
                        handleEditableChange("notes", e.target.value)
                      }
                      className="mt-1"
                      rows={3}
                    />
                  ) : (
                    <p className="text-gray-900 mt-1">
                      {client.notes || "No notes"}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Financial Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Billed</span>
                  <span className="font-medium">
                    ${(client.totalBilled || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Outstanding</span>
                  <span className="font-medium text-red-600">
                    ${(client.outstandingBalance || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Cases</span>
                  <span className="font-medium">{clientCases.length}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Recent Cases
                </CardTitle>
              </CardHeader>
              <CardContent>
                {clientCases.length > 0 ? (
                  <div className="space-y-3">
                    {clientCases.slice(0, 3).map((case_) => (
                      <div key={case_.id} className="p-3 bg-gray-50 rounded">
                        <p className="font-medium">{case_.caseTitle}</p>
                        <p className="text-sm text-gray-600">{case_.type}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No cases found</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClientDetailSafe() {
  const { id } = useParams<{ id: string }>();

  return (
    <ClientDetailErrorBoundary clientId={id}>
      <ClientDetailContent />
    </ClientDetailErrorBoundary>
  );
}
