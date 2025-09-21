# SignFlow - Digital Document Signing Platform

A modern, secure, and user-friendly e-signature platform built with Next.js, Supabase, and Framer Motion. SignFlow allows companies to upload documents, generate unique signing links for clients, and receive legally-binding e-signatures.

## Features

- 🚀 **Modern UI/UX**: Beautiful, responsive design with smooth animations
- 🌙 **Dark/Light Mode**: Toggle between themes with persistent preferences
- 📄 **PDF Support**: Upload and preview PDF documents
- ✍️ **Digital Signatures**: Draw signatures with mouse or touchpad
- 🔗 **Unique Signing Links**: Generate secure, time-limited signing URLs
- 📱 **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- 🔒 **Secure**: Built with enterprise-grade security practices
- ⚡ **Fast**: Optimized for performance with modern web technologies

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Backend**: Supabase (PostgreSQL, Storage, Auth)
- **PDF Processing**: react-pdf, pdf-lib
- **Signatures**: react-signature-canvas
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- Supabase account
- Git

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd signflow
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Set up Supabase**

   - Create a new Supabase project
   - Run the SQL commands from `supabase-schema.sql` in your Supabase SQL editor
   - Create storage buckets:
     - `documents` (for uploaded PDFs)
     - `signed-documents` (for signed PDFs)
   - Get your project URL and anon key

4. **Configure environment variables**
   Create a `.env.local` file in the root directory:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

5. **Run the development server**

   ```bash
   pnpm dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── page.tsx           # Landing page
│   ├── upload/            # Document upload page
│   ├── documents/         # Document management page
│   └── sign/[token]/      # Signing page
├── components/            # React components
│   ├── layout/           # Layout components (Header, Footer, Layout)
│   └── ui/               # UI components
├── lib/                  # Utility libraries
│   ├── theme.tsx         # Theme context and provider
│   ├── supabase.ts       # Supabase client and types
│   └── supabase-operations.ts # Database operations
└── public/               # Static assets
```

## User Flows

### Company (Admin) Workflow

1. **Upload Document**: Drag and drop PDF files
2. **Generate Link**: Create unique signing links
3. **Share Link**: Send to clients via email or other channels
4. **Track Status**: Monitor signing progress
5. **Download Signed**: Receive completed documents

### Client Workflow

1. **Open Link**: Click the signing link
2. **Review Document**: Preview the PDF
3. **Provide Information**: Enter name and email
4. **Draw Signature**: Create digital signature
5. **Sign & Download**: Complete the process

## API Endpoints

The application uses Supabase for backend operations:

- **Documents**: CRUD operations for document management
- **Signing Links**: Generate and manage unique signing URLs
- **Signatures**: Store signature data and signed documents
- **Storage**: File upload and retrieval

## Customization

### Themes

The app supports light and dark themes. Customize colors in `src/app/globals.css`:

```css
:root {
  --primary: #2563eb;
  --secondary: #f1f5f9;
  /* ... other variables */
}
```

### Styling

The app uses Tailwind CSS with custom CSS variables for consistent theming.

### Animations

Framer Motion animations can be customized in individual components.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The app can be deployed to any platform that supports Next.js:

- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Security Considerations

- All file uploads are validated for PDF format
- Signing links have expiration dates
- Row Level Security (RLS) is enabled in Supabase
- File access is controlled through Supabase Storage policies
- Client-side validation is supplemented with server-side checks

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@signflow.com or create an issue in the repository.

---

Built with ❤️ using Next.js, Supabase, and modern web technologies.
