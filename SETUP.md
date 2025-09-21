# SignFlow Setup Guide

## Quick Start

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Set up Supabase**

   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Run the SQL commands from `supabase-schema.sql` in your Supabase SQL editor
   - Create storage buckets:
     - `documents` (public access for uploaded PDFs)
     - `signed-documents` (public access for signed PDFs)

3. **Configure environment variables**
   Create `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Run the application**
   ```bash
   pnpm dev
   ```

## Features Implemented

✅ **Complete User Interface**

- Modern landing page with animations
- Document upload with drag-and-drop
- Document management dashboard
- Client signing interface

✅ **Core Functionality**

- PDF document upload and preview
- Digital signature capture
- Signature embedding in PDFs
- Unique signing link generation
- Document status tracking

✅ **Design & UX**

- Dark/light mode toggle
- Responsive design for all devices
- Smooth Framer Motion animations
- Modern UI with Tailwind CSS

✅ **Backend Integration**

- Supabase database schema
- File storage configuration
- Database operations and utilities
- Security policies

## Testing the Application

1. **Upload a Document**

   - Go to `/upload`
   - Drag and drop a PDF file
   - Wait for upload completion
   - Copy the generated signing link

2. **Test Signing Process**

   - Open the signing link in a new tab
   - Fill in signer information
   - Draw a signature
   - Click "Sign Document"
   - Download the signed PDF

3. **Manage Documents**
   - Go to `/documents`
   - View uploaded documents
   - Track signing status
   - Download signed documents

## File Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── upload/page.tsx       # Upload interface
│   ├── documents/page.tsx    # Document management
│   └── sign/[token]/page.tsx # Signing page
├── components/layout/        # Layout components
├── lib/                     # Utilities and configurations
└── public/
    └── sample-document.pdf  # Test PDF
```

## Next Steps

1. **Authentication**: Add user authentication with Supabase Auth
2. **Email Integration**: Send signing links via email
3. **Advanced Features**:
   - Multiple signers
   - Document templates
   - Audit trails
   - Advanced security
4. **Deployment**: Deploy to Vercel or your preferred platform

## Support

For questions or issues, please refer to the main README.md file or create an issue in the repository.
