# Reverse DLC - Glassmorphism Auth Platform

## Overview

This is a premium cheat-client subscription platform called "Reverse DLC" with a glassmorphism design aesthetic. The application provides user authentication, subscription management, admin controls, promo code systems for YouTubers, and config file management. The interface is primarily in Russian with some English elements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS v4 with custom glassmorphism design system
- **UI Components**: shadcn/ui (Radix primitives) with New York style variant
- **Build Tool**: Vite with custom plugins for Replit integration

The frontend follows a page-based architecture with shared components. Key pages include:
- Landing page with hero section and feature highlights
- Authentication (signup/signin) with glass-effect forms
- User profile with config management
- Admin panel for user management
- YouTube partner cabinet for promo code management
- FAQ and Purchase pages

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **Session Management**: express-session with PostgreSQL session store (connect-pg-simple)
- **Authentication**: Session-based auth with bcrypt password hashing
- **API Pattern**: RESTful endpoints under `/api/` prefix

The server handles:
- User authentication (signup, signin, signout)
- User profile and subscription management
- Admin operations (user CRUD, role management)
- Promo code creation and validation for YouTubers
- Config file storage per user

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Drizzle Kit with push command (`npm run db:push`)

Database tables:
- `users`: Core user data with roles (user, admin, youtuber), subscriptions, HWID binding
- `configs`: User-uploaded configuration files
- `plans`: Subscription plans with localized names
- `promoCodes`: Promo codes owned by YouTubers with usage tracking
- `systemLogs`: Audit logging for security events

### Role-Based Access
- **user**: Standard access to profile and configs
- **admin**: Full access including user management
- **youtuber**: Access to promo code cabinet

## External Dependencies

### Database
- PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- Session storage uses the same PostgreSQL instance

### Frontend Libraries
- Radix UI primitives for accessible components
- Lucide React for icons
- date-fns for date formatting
- embla-carousel for carousel components
- recharts for chart components

### Backend Libraries
- bcrypt for password hashing
- pg (node-postgres) for database connectivity
- express-session with connect-pg-simple for session persistence

### External Services Referenced
- FunPay integration link for purchases
- Discord server for community support
- Telegram channel for announcements
- hCaptcha (referenced in attached assets, not yet implemented in React version)

### Build & Development
- Vite for frontend bundling
- esbuild for server bundling in production
- Custom Replit plugins for development experience (cartographer, dev-banner, runtime-error-modal)