# GeoWonder 🌄

**Unforgettable Tours in Georgia**

GeoWonder is a modern travel agency website showcasing the stunning beauty and culture of Georgia. Built with Next.js 15, this full-stack web application provides a comprehensive platform for tour management, content publishing, and customer engagement.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15.4.4-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.12-2D3748)](https://www.prisma.io/)

## ✨ What GeoWonder Does

GeoWonder transforms Georgian travel experiences through:

- **Interactive Tour Showcase** - Beautifully presented tour packages with detailed descriptions and image galleries
- **Content Management** - Blog-style articles about Georgian culture, destinations, and travel tips
- **Visual Storytelling** - Dynamic photo galleries showcasing Georgian landscapes and experiences
- **Direct Engagement** - Integrated contact system for tour bookings and customer inquiries
- **Administrative Control** - Full-featured admin panel for content and tour management

> _"Georgia is not a country you visit. It's an experience you live."_

## 🚀 Why GeoWonder is Useful

### For Travel Enthusiasts

- Discover authentic Georgian experiences beyond typical tourist routes
- Browse high-quality visual content and detailed tour information
- Easy booking and inquiry process with multiple contact options

### For Travel Agencies

- Modern, responsive design optimized for conversions
- SEO-friendly architecture for better search visibility
- Scalable content management system
- Mobile-first approach for today's travelers

### For Developers

- Clean, modern codebase with TypeScript
- Well-organized component architecture
- Database-driven content with Prisma ORM
- Ready for deployment on Vercel or similar platforms

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm, yarn, pnpm, or bun

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/geowonder.git
   cd geowonder
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:

   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/geowonder"
   BLOB_READ_WRITE_TOKEN="your_vercel_blob_token"
   ```

4. **Set up the database**

   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed  # Optional: populate with sample data
   ```

5. **Run the development server**

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

6. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

### Usage Examples

**Viewing Tours**

```typescript
// Tours are automatically fetched and displayed
// Access individual tours at /tours
// View detailed tour information with galleries
```

**Admin Access**

```typescript
// Access admin panel at /admin
// Login with configured credentials
// Manage tours, articles, gallery, and settings
```

**Content Management**

```typescript
// Create and edit articles with rich text editor
// Upload and manage gallery images
// Reorder tours with drag-and-drop interface
```

## 📁 Project Structure

```
geowonder/
├── app/                    # Next.js app directory
│   ├── admin/             # Admin panel pages
│   ├── api/               # API routes
│   ├── articles/          # Blog/articles pages
│   ├── contact/           # Contact page
│   ├── gallery/           # Photo gallery
│   └── tours/             # Tour showcase pages
├── components/            # Reusable React components
│   ├── atoms/             # Basic UI elements
│   └── organisms/         # Complex components
├── lib/                   # Utility functions and configurations
├── prisma/                # Database schema and migrations
└── public/                # Static assets
```

## 🌍 Languages

The public site is in English (`/`), Georgian (`/ka`), Russian (`/ru`), German (`/de`) and Arabic (`/ar`, right-to-left). Guides and drivers lead tours in English, Russian and Georgian only, and the German and Arabic pages say so.

- **Site text** is in `messages/<locale>/*.json` (`common`, `home`, `pages`, `landing`, `faqs`). English is the source; edit it, then update the same key in the other four files. `npm run check-translations` flags missing keys, broken `{placeholders}`, changed link targets and missing plural forms.
- **Tours** are translated in the admin tour editor (one tab per language). The first translations came from `content/tours/<locale>/*.md`, loaded with `npm run tour-translations -- --apply`.
- **Articles** are translated by hand in the admin article editor (one tab per language). An article without a translation is listed in that language with an "In English" badge and links to the English version.
- Internal links are written without a language (`/tours/...`); the site points them at the reader's language.
- Visitors arriving at the homepage are sent to their language (saved choice, then browser language, then country). The language menu in the header saves the choice.

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run seed` - Seed database with sample data

## 🌐 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Configure environment variables in Vercel dashboard
4. Deploy automatically on every push

### Other Platforms

The application is compatible with any platform supporting Node.js applications:

- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 📚 Tech Stack

- **Framework:** Next.js 15 with App Router
- **Language:** TypeScript
- **Styling:** SCSS Modules
- **Database:** PostgreSQL with Prisma ORM
- **File Storage:** Vercel Blob
- **UI Components:** Custom component library
- **Animations:** Framer Motion
- **Rich Text:** TinyMCE Editor
- **Drag & Drop:** DND Kit

## 🙏 Acknowledgments

- **Georgia Tourism** for inspiration and cultural insights
- **Next.js Team** for the excellent framework
- **Vercel** for hosting and blob storage solutions
- **Open Source Community** for the amazing tools and libraries

---

**Made with ❤️ for Georgian tourism**

_For more information about Georgia and our tours, visit [www.geowonder.tours](https://www.geowonder.tours)_
