import { supabase } from "./supabase";
import { Document, SigningLink, Signature } from "./supabase";
import { v4 as uuidv4 } from "uuid";

export interface UpdateSuccessData {
  id: string;
  document_id: string;
  unique_token: string;
  signed_at: string;
  signer_name: string;
  signer_email: string;
  expired_at: string;
  created_at: string;
}

// Document operations
export async function uploadDocument(
  file: File,
  uploadedBy: string = "anonymous"
): Promise<Document | null> {
  try {
    // Generate unique file path
    const fileExt = file.name.split(".").pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `documents/${fileName}`;

    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("documents")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false
      });

    if (uploadError) {
      console.error("Error uploading file:", uploadError);
      return null;
    }

    // Create document record
    const { data, error } = await supabase
      .from("documents")
      .insert({
        name: file.name,
        file_path: filePath,
        file_size: file.size,
        uploaded_by: uploadedBy,
        status: "pending"
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating document record:", error);
      // Clean up uploaded file if database insert fails
      await supabase.storage.from("documents").remove([filePath]);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error in uploadDocument:", error);
    return null;
  }
}

export async function getDocuments(uploadedBy?: string): Promise<Document[]> {
  try {
    let query = supabase.from("documents").select("*");

    if (uploadedBy) {
      query = query.eq("uploaded_by", uploadedBy);
    }

    const { data, error } = await query.order("created_at", {
      ascending: false
    });

    if (error) {
      console.error("Error fetching documents:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error in getDocuments:", error);
    return [];
  }
}

export async function deleteDocument(documentId: string): Promise<boolean> {
  try {
    // Get document info first
    const { data: document, error: fetchError } = await supabase
      .from("documents")
      .select("file_path")
      .eq("id", documentId)
      .single();

    if (fetchError) {
      console.error("Error fetching document for deletion:", fetchError);
      return false;
    }

    if (document?.file_path) {
      // Delete file from storage
      const { error: storageError } = await supabase.storage
        .from("documents")
        .remove([document.file_path]);

      if (storageError) {
        console.error("Error deleting file from storage:", storageError);
        // Continue with database deletion even if storage deletion fails
      }
    }

    // Delete document record (cascade will handle related records)
    const { error } = await supabase
      .from("documents")
      .delete()
      .eq("id", documentId);

    if (error) {
      console.error("Error deleting document:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in deleteDocument:", error);
    return false;
  }
}

// Signing link operations
export async function createSigningLink(
  documentId: string,
  expiresInDays: number = 7
): Promise<SigningLink | null> {
  try {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    const { data, error } = await supabase.rpc("create_signing_link", {
      p_document_id: documentId,
      p_expires_at: expiresAt.toISOString()
    });

    if (error) {
      console.error("Error creating signing link:", error);
      return null;
    }

    // RPC functions might return data differently
    // Make sure to handle the response properly
    if (!data || (Array.isArray(data) && data.length === 0)) {
      console.error("No data returned from create_signing_link RPC");
      return null;
    }

    // If RPC returns an array, get the first item
    return Array.isArray(data) ? data[0] : data;
  } catch (error) {
    console.error("Error in createSigningLink:", error);
    return null;
  }
}

export async function getSigningLinkByToken(
  token: string
): Promise<SigningLink | null> {
  try {
    const { data, error } = await supabase
      .from("signing_links")
      .select(
        `
        *,
        documents (*)
      `
      )
      .eq("unique_token", token)
      .gt("expires_at", new Date().toISOString()) // Check if link is not expired
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        console.error("Signing link not found or expired");
      } else {
        console.error("Error fetching signing link:", error);
      }
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error in getSigningLinkByToken:", error);
    return null;
  }
}

export async function updateSigningLink(
  token: string,
  updates: Partial<SigningLink>
): Promise<{ data: UpdateSuccessData | null; error: Error | null }> {
  try {
    // Remove any undefined values from updates
    const cleanedUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    const { data, error } = await supabase
      .from("signing_links")
      .update(cleanedUpdates)
      .eq("unique_token", token)
      .select()
      .single();

    if (error) {
      console.error("Error updating signing link:", error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (error) {
    console.error("Error in updateSigningLink:", error);
    return {
      data: null,
      error: error instanceof Error ? error : new Error("Unknown error")
    };
  }
}

// Signature operations
export async function saveSignature(
  signingLinkId: string,
  signatureData: string,
  signedPdfPath: string
): Promise<Signature | null> {
  try {
    // First check if signature already exists for this link
    const { data: existingSignature, error: checkError } = await supabase
      .from("signatures")
      .select("id")
      .eq("signing_link_id", signingLinkId)
      .single();

    if (existingSignature && !checkError) {
      console.error("Signature already exists for this signing link");
      return null;
    }

    const { data, error } = await supabase
      .from("signatures")
      .insert({
        signing_link_id: signingLinkId,
        signature_data: signatureData,
        signed_pdf_path: signedPdfPath,
        signed_at: new Date().toISOString() // Explicitly set signed_at
      })
      .select()
      .single();

    if (error) {
      console.error("Error saving signature:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error in saveSignature:", error);
    return null;
  }
}

export async function getSignaturesByDocument(
  documentId: string
): Promise<Signature[]> {
  try {
    const { data, error } = await supabase
      .from("signatures")
      .select(
        `
        *,
        signing_links!inner (
          document_id,
          unique_token,
          expires_at
        )
      `
      )
      .eq("signing_links.document_id", documentId)
      .order("signed_at", { ascending: false });

    if (error) {
      console.error("Error fetching signatures:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error in getSignaturesByDocument:", error);
    return [];
  }
}

// Storage operations
export async function uploadSignedPdf(
  file: File | Blob,
  documentId: string,
  signerInfo?: string
): Promise<string | null> {
  try {
    // Generate unique path with timestamp
    const timestamp = Date.now();
    const fileName = `${documentId}_${timestamp}_${signerInfo || "signed"}.pdf`;
    const path = `signed/${fileName}`;

    const { data, error } = await supabase.storage
      .from("signed-documents")
      .upload(path, file, {
        contentType: "application/pdf",
        cacheControl: "3600",
        upsert: false
      });

    if (error) {
      console.error("Error uploading signed PDF:", error);
      return null;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("signed-documents")
      .getPublicUrl(path);

    return urlData.publicUrl;
  } catch (error) {
    console.error("Error in uploadSignedPdf:", error);
    return null;
  }
}

export async function getDocumentUrl(filePath: string): Promise<string | null> {
  try {
    // Check if the file exists first
    const { data: fileList, error: listError } = await supabase.storage
      .from("documents")
      .list(filePath.substring(0, filePath.lastIndexOf("/")), {
        limit: 1,
        search: filePath.substring(filePath.lastIndexOf("/") + 1)
      });

    if (listError || !fileList || fileList.length === 0) {
      console.error("File not found in storage");
      return null;
    }

    const { data } = supabase.storage.from("documents").getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error("Error in getDocumentUrl:", error);
    return null;
  }
}

export async function updateDocumentByDocumentId(
  documentId: string,
  signedUrl: string
): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from("documents")
      .update({
        status: "signed",
        signed_file_path: signedUrl
      })
      .eq("id", documentId)
      .select()
      .single();

    if (error) {
      console.error("Error updating document:", error);
      return false;
    }

    return !!data;
  } catch (error) {
    console.error("Error in updateDocumentByDocumentId:", error);
    return false;
  }
}
