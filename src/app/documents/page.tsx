"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Calendar,
  Download,
  Eye,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  X
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import {
  getDocuments,
  deleteDocument,
  getDocumentUrl
} from "@/lib/supabase-operations";
import { Document as DatabaseDocument } from "@/lib/supabase";

interface Document extends DatabaseDocument {
  size: number; // Converted from file_size
  uploadDate: string; // Converted from created_at
  signerEmail?: string;
  signedDate?: string;
  signingLink: string;
  signedUrl?: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<
    "all" | "pending" | "signed" | "expired"
  >("all");
  const [viewingDocument, setViewingDocument] = useState<{
    url: string;
    name: string;
  } | null>(null);

  // Fetch documents from database
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setLoading(true);
        const dbDocuments = await getDocuments();

        // Transform database documents to match our interface
        const transformedDocuments: Document[] = dbDocuments.map((doc) => ({
          ...doc,
          size: doc.file_size / (1024 * 1024), // Convert bytes to MB
          uploadDate: new Date(doc.created_at).toLocaleDateString(),
          signingLink: `${window.location.origin}/sign/${doc.id}`, // Using document ID as token for now
          signerEmail: undefined, // Will be populated from signing_links table if needed
          signedDate: undefined, // Will be populated from signing_links table if needed
          signedUrl: doc?.signed_file_path
        }));

        setDocuments(transformedDocuments);
      } catch (error) {
        console.error("Error fetching documents:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  const filteredDocuments = documents.filter(
    (doc) => filter === "all" || doc.status === filter
  );

  const getStatusIcon = (status: Document["status"]) => {
    switch (status) {
      case "signed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "expired":
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusColor = (status: Document["status"]) => {
    switch (status) {
      case "signed":
        return "text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400";
      case "pending":
        return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950 dark:text-yellow-400";
      case "expired":
        return "text-red-600 bg-red-50 dark:bg-red-950 dark:text-red-400";
    }
  };

  const handleViewDocument = async (doc: Document) => {
    try {
      const url = doc.signedUrl;
      if (url) {
        setViewingDocument({ url, name: doc.name });
      } else {
        console.error("Failed to get document URL");
      }
    } catch (error) {
      console.error("Error viewing document:", error);
    }
  };

  const handleDownloadDocument = async (doc: Document) => {
    try {
      const url = doc.signedUrl;
      if (url) {
        // Create a temporary link element
        const link = document.createElement("a");
        link.href = url;
        link.download = doc.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        console.error("Failed to get document URL for download");
      }
    } catch (error) {
      console.error("Error downloading document:", error);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    try {
      const success = await deleteDocument(id);
      if (success) {
        setDocuments((prev) => prev.filter((doc) => doc.id !== id));
      } else {
        console.error("Failed to delete document");
        // You could add a toast notification here
      }
    } catch (error) {
      console.error("Error deleting document:", error);
      // You could add a toast notification here
    }
  };

  return (
    <Layout>
      {/* Document Viewer Modal */}
      {viewingDocument && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="text-lg font-semibold">{viewingDocument.name}</h3>
              <button
                onClick={() => setViewingDocument(null)}
                className="p-2 rounded-full hover:bg-accent transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-1">
              <iframe
                src={`${viewingDocument.url}#toolbar=1&navpanes=1&scrollbar=1`}
                className="w-full h-full min-h-[70vh] border-none"
                title={viewingDocument.name}
              />
            </div>
          </motion.div>
        </div>
      )}

      <div className="bg-background py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-6xl mx-auto"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                  Document Management
                </h1>
                <p className="text-xl text-muted-foreground">
                  Manage your uploaded documents and track signing status
                </p>
              </div>
            </div>

            {/* Filter Tabs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex space-x-1 bg-muted p-1 rounded-lg mb-8 w-fit"
            >
              {(["all", "pending", "signed", "expired"] as const).map(
                (filterType) => (
                  <motion.button
                    key={filterType}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFilter(filterType)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${
                      filter === filterType
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {filterType}
                  </motion.button>
                )
              )}
            </motion.div>

            {/* Documents Grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={filter}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="grid gap-4"
              >
                {loading ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      Loading documents...
                    </h3>
                    <p className="text-muted-foreground">
                      Please wait while we fetch your documents
                    </p>
                  </motion.div>
                ) : filteredDocuments.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      No documents found
                    </h3>
                    <p className="text-muted-foreground">
                      {filter === "all"
                        ? "Upload your first document to get started"
                        : `No documents with status "${filter}"`}
                    </p>
                  </motion.div>
                ) : (
                  filteredDocuments.map((doc, index) => (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4 flex-1">
                          <div className="flex-shrink-0">
                            <FileText className="h-8 w-8 text-primary" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-foreground mb-1">
                              {doc.name}
                            </h3>

                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-3">
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>Uploaded {doc.uploadDate}</span>
                              </div>
                              <span>{doc.size} MB</span>
                              {doc.signerEmail && (
                                <span>Signed by {doc.signerEmail}</span>
                              )}
                              {doc.signedDate && (
                                <span>on {doc.signedDate}</span>
                              )}
                            </div>

                            <div className="flex items-center space-x-2">
                              <span
                                className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                  doc.status
                                )}`}
                              >
                                {getStatusIcon(doc.status)}
                                <span className="capitalize">{doc.status}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 ml-4">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleViewDocument(doc)}
                            className="p-2 hover:bg-accent rounded-lg transition-colors"
                            title="View document"
                          >
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          </motion.button>

                          {doc.status === "signed" && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleDownloadDocument(doc)}
                              className="p-2 hover:bg-accent rounded-lg transition-colors"
                              title="Download signed document"
                            >
                              <Download className="h-4 w-4 text-muted-foreground" />
                            </motion.button>
                          )}

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                            title="Delete document"
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
