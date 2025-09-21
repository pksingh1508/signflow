-- Supabase Database Schema for SignFlow
-- Run these SQL commands in your Supabase SQL editor

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create documents table
CREATE TABLE documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  uploaded_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'signed', 'expired')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create signing_links table
CREATE TABLE signing_links (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  unique_token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  signer_email TEXT,
  signer_name TEXT,
  signed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create signatures table
CREATE TABLE signatures (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  signing_link_id UUID NOT NULL REFERENCES signing_links(id) ON DELETE CASCADE,
  signature_data TEXT NOT NULL, -- Base64 encoded signature
  signed_pdf_path TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_documents_uploaded_by ON documents(uploaded_by);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_signing_links_token ON signing_links(unique_token);
CREATE INDEX idx_signing_links_document_id ON signing_links(document_id);
CREATE INDEX idx_signatures_signing_link_id ON signatures(signing_link_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for documents table
CREATE TRIGGER update_documents_updated_at 
    BEFORE UPDATE ON documents 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE signing_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE signatures ENABLE ROW LEVEL SECURITY;

-- Create policies (adjust based on your authentication needs)
-- For now, allowing all operations - you should implement proper authentication
CREATE POLICY "Allow all operations on documents" ON documents FOR ALL USING (true);
CREATE POLICY "Allow all operations on signing_links" ON signing_links FOR ALL USING (true);
CREATE POLICY "Allow all operations on signatures" ON signatures FOR ALL USING (true);

-- Create a function to generate unique tokens
-- Function to generate a unique token
CREATE OR REPLACE FUNCTION generate_unique_token()
RETURNS TEXT AS $$
DECLARE
    token TEXT;
    token_exists BOOLEAN;
BEGIN
    LOOP
        token := replace(replace(encode(gen_random_bytes(32), 'base64'), '+', '-'), '/', '_');
        token := regexp_replace(token, '=+$', '');
        SELECT EXISTS(
            SELECT 1 FROM signing_links WHERE unique_token = token
        ) INTO token_exists;

        IF NOT token_exists THEN
            RETURN token;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;


-- Function to create signing link
CREATE OR REPLACE FUNCTION create_signing_link(
    p_document_id UUID,
    p_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days')
)
RETURNS signing_links AS $$
DECLARE
    new_link signing_links;
BEGIN
    INSERT INTO signing_links (document_id, unique_token, expires_at)
    VALUES (p_document_id, generate_unique_token(), p_expires_at)
    RETURNING * INTO new_link;

    RETURN new_link;
END;
$$ LANGUAGE plpgsql;

