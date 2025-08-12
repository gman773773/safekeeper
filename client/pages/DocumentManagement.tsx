import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  Trash2,
  Plus,
  File,
  Image,
  FileImage,
  FileVideo,
  Archive,
  Grid,
  List,
  Calendar,
  User,
  Tag,
  FolderOpen,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useStoreOrFallback } from "@/lib/storeContext";
import { supabase } from "@/lib/supabase";

export default function DocumentManagement() {
  const navigate = useNavigate();
  const { currentStore: dataStore } = useStoreOrFallback();
  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [viewMode, setViewMode] = useState("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [caseFilter, setCaseFilter] = useState("all");
  const [showUpload, setShowUpload] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [previewDocument, setPreviewDocument] = useState(null);

  const [newDocument, setNewDocument] = useState({
    title: "",
    description: "",
    type: "other",
    caseId: "",
    clientId: "",
    tags: "",
    isConfidential: false,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [documentsData, casesData, clientsData] = await Promise.all([
          dataStore.getDocuments(),
          dataStore.getCases(),
          dataStore.getClients(),
        ]);
        setDocuments(documentsData);
        setCases(casesData);
        setClients(clientsData);
      } catch (error) {
        console.error("Error loading data:", error);
      }
    };

    loadData();
    const unsubscribeDocuments = dataStore.subscribeToDocuments(setDocuments);
    const unsubscribeCases = dataStore.subscribeToCases(setCases);
    const unsubscribeClients = dataStore.subscribeToClients(setClients);

    return () => {
      unsubscribeDocuments();
      unsubscribeCases();
      unsubscribeClients();
    };
  }, [dataStore]);

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.tags?.some((tag) =>
        tag.toLowerCase().includes(searchTerm.toLowerCase()),
      );

    const matchesType = typeFilter === "all" || doc.type === typeFilter;
    const matchesCase = caseFilter === "all" || doc.caseId === caseFilter;

    return matchesSearch && matchesType && matchesCase;
  });

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles(files);
    setShowUpload(true);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0 || !newDocument.title.trim()) return;

    try {
      const file = selectedFiles[0];
      const fileName = `${Date.now()}-${file.name}`;
      const filePath = `documents/${fileName}`;

      // Set initial progress
      setUploadProgress({ [file.name]: 0 });

      console.log("Starting file upload to Supabase Storage...");

      // Upload file to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Supabase upload error:", uploadError);
        // Fallback: create document record without file URL for now
        alert(
          "File upload failed, but document record will be created. Storage bucket may need configuration.",
        );
      }

      // Update progress to 50% after upload
      setUploadProgress({ [file.name]: 50 });

      // Get public URL if upload was successful
      let fileUrl = null;
      if (uploadData && !uploadError) {
        const { data: urlData } = supabase.storage
          .from("documents")
          .getPublicUrl(filePath);
        fileUrl = urlData.publicUrl;
        console.log("File uploaded successfully:", fileUrl);
      }

      // Update progress to 75%
      setUploadProgress({ [file.name]: 75 });

      // Create document record in database
      await dataStore.addDocument({
        title: newDocument.title,
        description: newDocument.description,
        type: newDocument.type,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        caseId: newDocument.caseId || undefined,
        clientId: newDocument.clientId || undefined,
        uploadedBy: "Claire H. Kim",
        tags: newDocument.tags
          ? newDocument.tags.split(",").map((t) => t.trim())
          : [],
        isConfidential: newDocument.isConfidential,
        fileUrl: fileUrl || `placeholder://${file.name}`, // Use actual URL or placeholder
      });

      // Complete progress
      setUploadProgress({ [file.name]: 100 });

      // Reset form after short delay
      setTimeout(() => {
        setNewDocument({
          title: "",
          description: "",
          type: "other",
          caseId: "",
          clientId: "",
          tags: "",
          isConfidential: false,
        });
        setSelectedFiles([]);
        setShowUpload(false);
        setUploadProgress({});
      }, 1000);

      console.log("Document upload completed successfully");
    } catch (error) {
      console.error("Error uploading document:", error);
      setUploadProgress({});
      alert(`Failed to upload document: ${error.message}`);
    }
  };

  const handleDownload = async (document) => {
    try {
      await dataStore.downloadDocument(document.id);
    } catch (error) {
      console.error("Download error:", error);
      alert(`Failed to download ${document.fileName}: ${error.message}`);
    }
  };

  const handlePreview = (document) => {
    console.log("Preview requested for:", document.fileName);
    if (document.fileUrl && document.fileUrl.startsWith("http")) {
      setPreviewDocument(document);
    } else {
      alert(
        `Preview functionality ready for: ${document.fileName}\n\nNote: File preview requires proper Supabase Storage configuration.`,
      );
    }
  };

  const getFileIcon = (mimeType) => {
    if (mimeType?.startsWith("image/"))
      return <FileImage className="h-8 w-8 text-blue-500" />;
    if (mimeType?.startsWith("video/"))
      return <FileVideo className="h-8 w-8 text-purple-500" />;
    if (mimeType?.includes("pdf"))
      return <FileText className="h-8 w-8 text-red-500" />;
    return <File className="h-8 w-8 text-gray-500" />;
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "motion":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "evidence":
        return "bg-green-100 text-green-800 border-green-200";
      case "correspondence":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "court-order":
        return "bg-red-100 text-red-800 border-red-200";
      case "contract":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const documentsByType = documents.reduce((acc, doc) => {
    acc[doc.type] = (acc[doc.type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Document Library</h1>
            <p className="text-muted-foreground">
              Store, organize and access all case documents
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.mp4,.mov,.txt"
          />
          <Button
            size="lg"
            onClick={() => fileInputRef.current?.click()}
            className="bg-green-600 hover:bg-green-700"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Documents
          </Button>
        </div>
      </div>

      {/* Document Stats */}
      <div className="grid gap-4 md:grid-cols-6">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-700">
              {documents.length}
            </div>
            <div className="text-sm font-medium text-blue-600">TOTAL DOCS</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-700">
              {documentsByType.motion || 0}
            </div>
            <div className="text-sm font-medium text-green-600">MOTIONS</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-700">
              {documentsByType.evidence || 0}
            </div>
            <div className="text-sm font-medium text-purple-600">EVIDENCE</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-yellow-700">
              {documentsByType.correspondence || 0}
            </div>
            <div className="text-sm font-medium text-yellow-600">
              CORRESPONDENCE
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-700">
              {documentsByType["court-order"] || 0}
            </div>
            <div className="text-sm font-medium text-red-600">COURT ORDERS</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-700">
              {documentsByType.other || 0}
            </div>
            <div className="text-sm font-medium text-gray-600">OTHER</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-wrap items-center gap-4 bg-card p-4 rounded-lg border">
        <div className="flex-1 min-w-64">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Document Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="motion">Motions</SelectItem>
            <SelectItem value="evidence">Evidence</SelectItem>
            <SelectItem value="correspondence">Correspondence</SelectItem>
            <SelectItem value="court-order">Court Orders</SelectItem>
            <SelectItem value="contract">Contracts</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
        <Select value={caseFilter} onValueChange={setCaseFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by Case" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cases</SelectItem>
            {cases.map((case_) => (
              <SelectItem key={case_.id} value={case_.id}>
                {case_.caseTitle}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Documents Display */}
      {filteredDocuments.length === 0 ? (
        <Card className="p-12 text-center">
          <FolderOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No Documents Found</h3>
          <p className="text-muted-foreground mb-4">
            {documents.length === 0
              ? "Upload your first document to get started"
              : "Try adjusting your search or filters"}
          </p>
          <Button onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" />
            Upload Documents
          </Button>
        </Card>
      ) : (
        <>
          {viewMode === "grid" && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredDocuments.map((document) => {
                const relatedCase = cases.find((c) => c.id === document.caseId);

                return (
                  <Card
                    key={document.id}
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        {getFileIcon(document.mimeType)}
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handlePreview(document)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(document)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <h4 className="font-semibold text-sm mb-1 line-clamp-2">
                        {document.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mb-2">
                        {document.fileName}
                      </p>

                      {document.description && (
                        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                          {document.description}
                        </p>
                      )}

                      <div className="space-y-2">
                        <Badge
                          variant="outline"
                          className={getTypeColor(document.type)}
                        >
                          {document.type.replace("-", " ")}
                        </Badge>

                        {document.isConfidential && (
                          <Badge variant="destructive" className="text-xs">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Confidential
                          </Badge>
                        )}

                        {relatedCase && (
                          <div className="text-xs text-muted-foreground">
                            <FileText className="h-3 w-3 inline mr-1" />
                            {relatedCase.caseTitle}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{formatFileSize(document.fileSize)}</span>
                          <span>
                            {new Date(
                              document.uploadedDate,
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {viewMode === "list" && (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {filteredDocuments.map((document) => {
                    const relatedCase = cases.find(
                      (c) => c.id === document.caseId,
                    );

                    return (
                      <div
                        key={document.id}
                        className="p-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          {getFileIcon(document.mimeType)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold truncate">
                                {document.title}
                              </h4>
                              <Badge
                                variant="outline"
                                className={getTypeColor(document.type)}
                              >
                                {document.type.replace("-", " ")}
                              </Badge>
                              {document.isConfidential && (
                                <Badge
                                  variant="destructive"
                                  className="text-xs"
                                >
                                  Confidential
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {document.fileName}
                            </p>
                            {document.description && (
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                                {document.description}
                              </p>
                            )}
                            {relatedCase && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Case: {relatedCase.caseTitle}
                              </div>
                            )}
                          </div>
                          <div className="text-right text-sm text-muted-foreground">
                            <div>{formatFileSize(document.fileSize)}</div>
                            <div>
                              {new Date(
                                document.uploadedDate,
                              ).toLocaleDateString()}
                            </div>
                            <div className="text-xs">{document.uploadedBy}</div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handlePreview(document)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownload(document)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Upload Dialog */}
      <Dialog open={showUpload} onOpenChange={setShowUpload}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload Documents</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedFiles.length > 0 && (
              <div className="border rounded-lg p-4 bg-muted/50">
                <h4 className="font-medium mb-2">Selected Files:</h4>
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <File className="h-4 w-4" />
                    <span>{file.name}</span>
                    <span className="text-muted-foreground">
                      ({formatFileSize(file.size)})
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Document Title *</Label>
                <Input
                  id="title"
                  value={newDocument.title}
                  onChange={(e) =>
                    setNewDocument({ ...newDocument, title: e.target.value })
                  }
                  placeholder="Enter document title"
                />
              </div>
              <div>
                <Label htmlFor="type">Document Type</Label>
                <Select
                  value={newDocument.type}
                  onValueChange={(value) =>
                    setNewDocument({ ...newDocument, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="motion">Motion</SelectItem>
                    <SelectItem value="evidence">Evidence</SelectItem>
                    <SelectItem value="correspondence">
                      Correspondence
                    </SelectItem>
                    <SelectItem value="court-order">Court Order</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newDocument.description}
                onChange={(e) =>
                  setNewDocument({
                    ...newDocument,
                    description: e.target.value,
                  })
                }
                placeholder="Brief description of the document"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="case">Related Case</Label>
                <Select
                  value={newDocument.caseId}
                  onValueChange={(value) =>
                    setNewDocument({ ...newDocument, caseId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a case..." />
                  </SelectTrigger>
                  <SelectContent>
                    {cases.map((case_) => (
                      <SelectItem key={case_.id} value={case_.id}>
                        {case_.caseTitle}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={newDocument.tags}
                  onChange={(e) =>
                    setNewDocument({ ...newDocument, tags: e.target.value })
                  }
                  placeholder="important, urgent, review"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="confidential"
                checked={newDocument.isConfidential}
                onChange={(e) =>
                  setNewDocument({
                    ...newDocument,
                    isConfidential: e.target.checked,
                  })
                }
              />
              <Label htmlFor="confidential">Mark as Confidential</Label>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleUpload}
                disabled={
                  !newDocument.title.trim() || selectedFiles.length === 0
                }
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Document{selectedFiles.length > 1 ? "s" : ""}
              </Button>
              <Button variant="outline" onClick={() => setShowUpload(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog
        open={!!previewDocument}
        onOpenChange={() => setPreviewDocument(null)}
      >
        <DialogContent className="max-w-4xl max-h-[90vh]">
          {previewDocument && (
            <>
              <DialogHeader>
                <DialogTitle>{previewDocument.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getFileIcon(previewDocument.mimeType)}
                    <div>
                      <div className="font-medium">
                        {previewDocument.fileName}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatFileSize(previewDocument.fileSize)} •{" "}
                        {new Date(
                          previewDocument.uploadedDate,
                        ).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Button onClick={() => handleDownload(previewDocument)}>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>

                {previewDocument.description && (
                  <p className="text-sm text-muted-foreground">
                    {previewDocument.description}
                  </p>
                )}

                <div className="border rounded-lg p-4 h-96 bg-muted/20 flex items-center justify-center">
                  {previewDocument.mimeType?.startsWith("image/") ? (
                    <img
                      src={previewDocument.fileUrl}
                      alt={previewDocument.title}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <div className="text-center">
                      {getFileIcon(previewDocument.mimeType)}
                      <p className="mt-2 text-muted-foreground">
                        Preview not available for this file type. Click download
                        to open.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
