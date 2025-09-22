import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Document {
  id: string;
  name: string;
  file_path: string;
  file_size: number;
  created_at: string;
  signed_file_path?: string;
  uploaded_by: string;
  status: "pending" | "signed" | "expired";
}

export interface SigningLink {
  id: string;
  document_id: string;
  unique_token: string;
  expires_at: string;
  created_at: string;
  signed_at?: string;
  signer_email?: string;
  signer_name?: string;
}

export interface Signature {
  id: string;
  signing_link_id: string;
  signature_data: string; // Base64 encoded signature
  signed_pdf_path: string;
  created_at: string;
}
