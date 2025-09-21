"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  Copy,
  ExternalLink
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { v4 as uuidv4 } from "uuid";
import { uploadDocument, createSigningLink } from "@/lib/supabase-operations";

interface UploadedFile {
  id: string;
  file: File;
  status: "uploading" | "completed" | "error";
  signingLink?: string;
}

export default function UploadPage() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (file) => file.type === "application/pdf"
    );

    handleFiles(droppedFiles);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        const selectedFiles = Array.from(e.target.files).filter(
          (file) => file.type === "application/pdf"
        );
        handleFiles(selectedFiles);
      }
    },
    []
  );

  const handleFiles = useCallback(async (fileList: File[]) => {
    const newFiles: UploadedFile[] = fileList.map((file) => ({
      id: uuidv4(),
      file,
      status: "uploading" as const
    }));

    setFiles((prev) => [...prev, ...newFiles]);

    // Upload files to database
    for (const fileObj of newFiles) {
      try {
        // Upload document to Supabase
        const document = await uploadDocument(fileObj.file);

        if (document) {
          // Create signing link
          const signingLink = await createSigningLink(document.id);

          if (signingLink) {
            // Update file status to completed with signing link
            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileObj.id
                  ? {
                      ...f,
                      status: "completed",
                      signingLink: `${window.location.origin}/sign/${signingLink.unique_token}`
                    }
                  : f
              )
            );
          } else {
            // Failed to create signing link
            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileObj.id ? { ...f, status: "error" } : f
              )
            );
          }
        } else {
          // Failed to upload document
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileObj.id ? { ...f, status: "error" } : f
            )
          );
        }
      } catch (error) {
        console.error("Error uploading file:", error);
        // Update file status to error
        setFiles((prev) =>
          prev.map((f) => (f.id === fileObj.id ? { ...f, status: "error" } : f))
        );
      }
    }
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could add a toast notification here
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  }, []);

  const handleChooseFiles = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <Layout>
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Upload Documents
              </h1>
              <p className="text-xl text-muted-foreground">
                Upload PDF documents to generate secure signing links
              </p>
            </div>

            {/* Upload Area */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                isDragOver
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full">
                  <Upload className="h-8 w-8 text-primary" />
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Drop PDF files here
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    or click to browse files
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf"
                  onChange={handleFileInput}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
                  onClick={handleChooseFiles}
                >
                  Choose Files
                </motion.button>
              </div>
            </motion.div>

            {/* File List */}
            <AnimatePresence>
              {files.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6 }}
                  className="mt-8 space-y-4"
                >
                  <h3 className="text-xl font-semibold text-foreground">
                    Uploaded Documents
                  </h3>

                  {files.map((fileObj) => (
                    <motion.div
                      key={fileObj.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="bg-card border border-border rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0">
                            <FileText className="h-8 w-8 text-primary" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {fileObj.file.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {(fileObj.file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          {fileObj.status === "uploading" && (
                            <div className="flex items-center space-x-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                              <span className="text-sm text-muted-foreground">
                                Uploading...
                              </span>
                            </div>
                          )}

                          {fileObj.status === "error" && (
                            <div className="flex items-center space-x-2">
                              <X className="h-5 w-5 text-red-500" />
                              <span className="text-sm text-red-500">
                                Upload failed
                              </span>
                            </div>
                          )}

                          {fileObj.status === "completed" &&
                            fileObj.signingLink && (
                              <div className="flex items-center space-x-2">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                <div className="flex items-center space-x-2">
                                  <input
                                    type="text"
                                    value={fileObj.signingLink}
                                    readOnly
                                    className="text-sm bg-muted px-2 py-1 rounded border border-border min-w-0 w-64"
                                  />
                                  <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() =>
                                      copyToClipboard(fileObj.signingLink!)
                                    }
                                    className="p-1 hover:bg-accent rounded"
                                  >
                                    <Copy className="h-4 w-4 text-muted-foreground" />
                                  </motion.button>
                                  <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() =>
                                      window.open(fileObj.signingLink, "_blank")
                                    }
                                    className="p-1 hover:bg-accent rounded"
                                  >
                                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                  </motion.button>
                                </div>
                              </div>
                            )}

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => removeFile(fileObj.id)}
                            className="p-1 hover:bg-destructive/10 rounded"
                          >
                            <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
