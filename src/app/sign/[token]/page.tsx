// Solution 1: Replace with iframe (Simplest and most reliable)
"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SignaturePad from "react-signature-canvas";
import {
  Download,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  FileText,
  User,
  Mail
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { PDFDocument as PDFLibDocument } from "pdf-lib";
import {
  getSigningLinkByToken,
  getDocumentUrl,
  saveSignature,
  uploadSignedPdf,
  updateSigningLink,
  updateDocumentByDocumentId
} from "@/lib/supabase-operations";
import { SigningLink, Document } from "@/lib/supabase";
import { useParams } from "next/navigation";

// Extended interface for SigningLink with nested document
interface SigningLinkWithDocument extends SigningLink {
  documents: Document;
}

// Simple PDF Viewer using iframe
const SimplePDFViewer = ({ fileUrl }: { fileUrl: string }) => {
  return (
    <iframe
      src={`${fileUrl}#toolbar=1&navpanes=1&scrollbar=1&page=1&view=FitH`}
      width="100%"
      height="100%"
      title="PDF Document"
      className="border-none"
      style={{ minHeight: "600px" }}
      onError={(e) => {
        console.error("PDF iframe error:", e);
      }}
    />
  );
};

export default function SigningPage() {
  const params = useParams<{ token: string }>();
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [signerName, setSignerName] = useState<string>("");
  const [signerEmail, setSignerEmail] = useState<string>("");
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [isSigned, setIsSigned] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [signingLink, setSigningLink] =
    useState<SigningLinkWithDocument | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  const signaturePadRef = useRef<SignaturePad>(null);
  const [signatureData, setSignatureData] = useState<string | null>(null);

  // Ensure component is mounted on client side
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Fetch signing link and PDF from database
  useEffect(() => {
    const loadSigningData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const token = params?.token;
        console.log("token", token);

        if (!token) {
          setError("Invalid signing link. Token is missing.");
          return;
        }

        // Fetch signing link by token
        const linkData = (await getSigningLinkByToken(
          token
        )) as SigningLinkWithDocument | null;

        if (!linkData) {
          setError(
            "Invalid or expired signing link. Please check the URL and try again."
          );
          return;
        }

        // Check if link is expired
        const now = new Date();
        const expiresAt = new Date(linkData.expires_at);
        if (now > expiresAt) {
          setError("This signing link has expired. Please request a new one.");
          return;
        }

        // Check if already signed
        if (linkData.signed_at) {
          setError("This document has already been signed.");
          return;
        }

        setSigningLink(linkData as SigningLinkWithDocument);

        // Get the document URL
        if (linkData.documents && linkData.documents.file_path) {
          const documentUrl = await getDocumentUrl(
            linkData.documents.file_path
          );
          if (documentUrl) {
            setPdfData(documentUrl);
          } else {
            setError("Failed to load document. Please try again.");
          }
        } else {
          setError("Document not found. Please contact the sender.");
        }
      } catch (err) {
        console.error("Error loading signing data:", err);
        setError("Failed to load document. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    if (params?.token && isMounted) {
      loadSigningData();
    }
  }, [params?.token, isMounted]);

  const clearSignature = (): void => {
    if (signaturePadRef.current) {
      signaturePadRef.current.clear();
      setSignatureData(null);
    }
  };

  const captureSignature = (): void => {
    if (signaturePadRef.current && !signaturePadRef.current.isEmpty()) {
      const dataURL = signaturePadRef.current.toDataURL();
      setSignatureData(dataURL);
    }
  };

  const embedSignatureInPDF = async (): Promise<Uint8Array | null> => {
    if (!signatureData || !pdfData) return null;

    try {
      // Fetch the PDF
      const response = await fetch(pdfData);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const pdfBytes = await response.arrayBuffer();
      const pdfDoc = await PDFLibDocument.load(pdfBytes);

      // Get the first page
      const pages = pdfDoc.getPages();
      if (pages.length === 0) {
        throw new Error("PDF has no pages");
      }

      const firstPage = pages[0];
      const { width, height } = firstPage.getSize();

      // Convert signature to PNG
      const signatureImage = await pdfDoc.embedPng(signatureData);

      // Add signature to the PDF (positioned at bottom right)
      firstPage.drawImage(signatureImage, {
        x: Math.max(0, width - 200),
        y: Math.max(0, 50),
        width: Math.min(150, width - 50),
        height: 75
      });

      // Add signer info
      firstPage.drawText(`Signed by: ${signerName}`, {
        x: 50,
        y: Math.max(0, 30),
        size: 12
      });

      firstPage.drawText(`Date: ${new Date().toLocaleDateString()}`, {
        x: 50,
        y: Math.max(0, 15),
        size: 12
      });

      // Save the PDF
      const pdfBytesModified = await pdfDoc.save();
      return pdfBytesModified;
    } catch (error) {
      console.error("Error embedding signature:", error);
      throw new Error("Failed to embed signature in PDF");
    }
  };

  const handleSignDocument = async (): Promise<void> => {
    if (!signerName.trim() || !signerEmail.trim()) {
      setError("Please fill in all required fields");
      return;
    }

    if (!signatureData) {
      setError("Please provide your signature");
      return;
    }

    if (!signingLink) {
      setError("Signing link not found. Please refresh the page.");
      return;
    }

    setIsSigning(true);
    setError(null);

    try {
      const signedPdfBytes = await embedSignatureInPDF();

      if (!signedPdfBytes || signedPdfBytes.length === 0) {
        throw new Error("Failed to generate signed PDF");
      }

      // Create a File object from the signed PDF bytes
      const signedPdfFile = new File(
        [new Uint8Array(signedPdfBytes)],
        `signed-${signingLink.documents?.name || "document"}.pdf`,
        {
          type: "application/pdf"
        }
      );

      // Upload the signed PDF to storage
      const signedPdfPath = `signed-documents/${Date.now()}-${
        signingLink.documents?.name || "document"
      }.pdf`;
      const signedPdfUrl = await uploadSignedPdf(signedPdfFile, signedPdfPath);

      if (!signedPdfUrl) {
        throw new Error("Failed to upload signed document");
      }

      // Save signature data to database
      const signatureRecord = await saveSignature(
        signingLink.id,
        signatureData,
        signedPdfPath
      );

      if (!signatureRecord) {
        throw new Error("Failed to save signature");
      }

      // Update signing link with signer information and signed timestamp
      const token = params?.token;
      const updateRespone = await updateSigningLink(token, {
        signer_name: signerName,
        signer_email: signerEmail,
        signed_at: new Date().toISOString()
      });

      if (updateRespone.data == null || updateRespone.error) {
        console.warn("Failed to update signing link status");
        setError("Failed to update signing link status");
        return;
      }
      const response = await updateDocumentByDocumentId(
        updateRespone.data?.document_id || "",
        signedPdfUrl
      );
      if (!response) {
        setError("Document signed successfully");
      }
      // console.log("signed url and the data", updateRespone, signedPdfUrl);

      // Convert to proper ArrayBuffer for Blob compatibility
      const pdfBuffer: any =
        signedPdfBytes instanceof Uint8Array
          ? signedPdfBytes.buffer.slice(
              signedPdfBytes.byteOffset,
              signedPdfBytes.byteOffset + signedPdfBytes.byteLength
            )
          : signedPdfBytes;

      // Create blob and object URL
      const blob = new Blob([pdfBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      // Trigger download
      const link = document.createElement("a");
      link.href = url;
      link.download = `signed-${signingLink.documents?.name || "document"}.pdf`;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Cleanup (delay so some browsers don't revoke early)
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setIsSigned(true);
    } catch (error) {
      console.error("Error signing document:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "An error occurred while signing the document";
      setError(errorMessage);
    } finally {
      setIsSigning(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<string>>
  ): void => {
    setter(e.target.value);
    if (error) setError(null); // Clear error when user starts typing
  };

  // Don't render anything until mounted (prevents hydration issues)
  if (!isMounted) {
    return null;
  }

  // Loading state
  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading document...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (isSigned) {
    return (
      <Layout>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-md mx-auto px-4"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full mb-6">
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-4">
              Document Signed Successfully!
            </h1>
            <p className="text-muted-foreground mb-6">
              Your signed document has been downloaded. Thank you for using
              SignFlow.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.close()}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Close Window
            </motion.button>
          </motion.div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-6xl mx-auto"
          >
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Sign Document
              </h1>
              <p className="text-xl text-muted-foreground">
                Please review the document and provide your signature
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* PDF Viewer */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="bg-card border border-border rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Document Preview</span>
                  </h3>
                </div>

                <div
                  className="border border-border rounded-lg overflow-hidden"
                  style={{ height: "600px" }}
                >
                  {pdfData ? (
                    <SimplePDFViewer fileUrl={pdfData} />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Loading PDF...</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Signature Form */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="space-y-6"
              >
                {/* Signer Information */}
                <div className="bg-card border border-border rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Signer Information</span>
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="signerName"
                        className="block text-sm font-medium text-foreground mb-2"
                      >
                        Full Name *
                      </label>
                      <input
                        id="signerName"
                        type="text"
                        value={signerName}
                        onChange={(e) => handleInputChange(e, setSignerName)}
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signerEmail"
                        className="block text-sm font-medium text-foreground mb-2"
                      >
                        Email Address *
                      </label>
                      <input
                        id="signerEmail"
                        type="email"
                        value={signerEmail}
                        onChange={(e) => handleInputChange(e, setSignerEmail)}
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                        placeholder="Enter your email address"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Signature Pad */}
                <div className="bg-card border border-border rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">
                      Digital Signature
                    </h3>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={clearSignature}
                      type="button"
                      className="flex items-center space-x-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Clear</span>
                    </motion.button>
                  </div>

                  <div className="border-2 border-dashed border-border rounded-lg p-4">
                    <SignaturePad
                      ref={signaturePadRef}
                      canvasProps={{
                        className:
                          "w-full h-32 bg-white dark:bg-gray-800 rounded",
                        style: { border: "none" }
                      }}
                      onEnd={captureSignature}
                    />
                  </div>

                  <p className="text-sm text-muted-foreground mt-2">
                    Please sign in the box above using your mouse or touchpad
                  </p>
                </div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center space-x-2 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg"
                    >
                      <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 flex-shrink-0" />
                      <span className="text-sm text-red-600 dark:text-red-400">
                        {error}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Sign Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSignDocument}
                  disabled={
                    isSigning ||
                    !signatureData ||
                    !signerName.trim() ||
                    !signerEmail.trim()
                  }
                  type="button"
                  className="w-full bg-primary text-primary-foreground py-4 rounded-lg font-semibold text-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                >
                  {isSigning ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Signing Document...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5" />
                      <span>Sign Document</span>
                    </>
                  )}
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
