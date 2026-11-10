# NEUCC

## Computer Club, Netrokona University, Bangladesh

NEUCC is the official website and management platform for the Computer Club of Netrokona University, Bangladesh. It provides a public website for students and visitors and a role-based dashboard for managing club activities.

## Features

### Public website

- Club homepage with hero images, activities, statistics, leadership messages, executives, sponsors, and gallery
- Public event listings and event detail pages
- Notice board with categories and downloadable notices
- Committee and executive member information
- Membership registration
- Sponsor and gallery sections

### Management dashboard

- Role-based access for administrators, moderators, and members
- Event creation, editing, publishing, and sponsor management
- Committee, post, and member assignment management
- Notice creation, approval, PDF generation, and public visibility controls
- Gallery, sponsor, message, profile, and system settings management
- Audit logs, authentication session logs, and contact messages

### Authentication and security

- Email/password login
- Google authentication
- Refresh-token based sessions
- Password reset with OTP verification
- Login lockout and OTP attempt protection
- Role-based authorization

## Technology stack

- **Next.js 16** with the App Router
- **React 19** and TypeScript
- **PostgreSQL** with **Prisma ORM**
- **Tailwind CSS**
- **JWT and session-based authentication**
- **Cloudinary** for image uploads
- **Nodemailer** for email and OTP delivery
- **Zod** and React Hook Form for validation
- **Vitest** for tests
- **Puppeteer/Chromium** for notice PDF generation

## Project structure

```text
app/
├── (public)/          Public pages
├── (auth)/            Login and password recovery
├── dashboard/         Private dashboard pages
└── api/               Backend API routes

components/            Reusable UI components
lib/                   Authentication and service-layer logic
prisma/                Database schema and seed files
__tests__/             Validation tests
```

## Getting started

### Prerequisites

- Node.js
- PostgreSQL
- npm, pnpm, yarn, or Bun

### Installation

```bash
npm install
```

Configure the required environment variables for the database, authentication, email, storage, and application services in an environment file before starting the application.

Generate the Prisma client and seed the database when required:

```bash
npm run prisma:generate
npm run db:seed
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available scripts

```bash
npm run dev             # Start the development server
npm run build           # Create a production build
npm run start           # Start the production server
npm run lint            # Run ESLint
npm test                # Run Vitest tests
npm run prisma:generate # Generate the Prisma client
npm run db:seed         # Seed the database
```

## Database

The Prisma schema is located at `prisma/schema.prisma`. It defines users, authentication logs, committees, posts, events, sponsors, galleries, messages, notices, and system settings.

## License

This project is maintained for the Computer Club, Netrokona University, Bangladesh.