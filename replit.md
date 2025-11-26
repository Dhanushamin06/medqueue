# MedQueueNet - Hospital Queue Management System

## Overview

MedQueueNet is a real-time hospital queue management system designed to coordinate patients, doctors, and reception staff. The application provides three distinct user interfaces optimized for different roles (Reception, Doctor, Patient), with real-time synchronization via WebSocket to ensure all parties see up-to-date queue status without requiring manual refreshes.

**Core Purpose**: Streamline patient flow in hospital settings by providing clear visibility into queue status, automated patient notifications, and efficient consultation workflow management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- Single Page Application (SPA) using Wouter for client-side routing
- Component-based architecture with role-specific pages (Home, ReceptionDashboard, DoctorDashboard, PatientView)
- UI built with shadcn/ui components (Radix UI primitives) following Material Design principles
- Tailwind CSS for styling with custom design system defined in `design_guidelines.md`

**State Management**:
- TanStack Query (React Query) for server state management and caching
- Local component state for UI interactions
- Custom WebSocket hook (`use-websocket.ts`) for real-time queue updates
- No global state management library - relies on React Query's cache and WebSocket broadcasts

**Design Philosophy**:
- System-based approach prioritizing clarity and accessibility over visual flair
- High-contrast, medical-appropriate UI optimized for quick scanning
- Mobile-first responsive design with role-specific layouts
- Inter font family for exceptional legibility at all sizes

### Backend Architecture

**Server Framework**: Express.js (Node.js)
- RESTful API endpoints for CRUD operations on patients
- WebSocket server for real-time bidirectional communication
- Middleware for JSON parsing, logging, and request tracking
- Separate dev/prod server configurations for Vite integration during development

**API Design**:
- Resource-based endpoints (`/api/patients`, `/api/patients/:id`, etc.)
- Status update operations with optional metadata (doctor name, room number)
- Department and status filtering capabilities
- Queue statistics endpoint for dashboard metrics

**Real-Time Communication**:
- WebSocket server mounted at `/ws` path
- Broadcast pattern: server pushes updates to all connected clients
- Client heartbeat with PING/PONG messages
- Automatic reconnection logic with exponential backoff
- Message types: QUEUE_UPDATE, PATIENT_CALLED, SYNC_REQUEST, PING, PONG

**Data Storage Pattern**:
- Interface-based storage abstraction (`IStorage`) allowing multiple implementations
- Current implementation: In-memory storage (`MemStorage`) using Map data structures
- Designed to support future PostgreSQL integration via Drizzle ORM
- Schema defined in `shared/schema.ts` for type safety across client/server

**Why In-Memory Storage**:
- Simplifies initial development and deployment
- Sufficient for single-instance deployments in small clinics
- Easy to migrate to PostgreSQL when horizontal scaling is needed
- All business logic already compatible with async operations

### Data Models

**Patient Entity**:
- Core fields: id, queueNumber, name, phone, department
- Status workflow: waiting → called → in-consultation → completed (with "away" state for temporary absences)
- Timestamps: registeredAt, calledAt
- Consultation metadata: doctorName, roomNumber

**Queue Management**:
- Auto-incrementing queue numbers starting from 1
- Department-based organization (Cardiology, Orthopedics, Neurology, Pediatrics, General Medicine)
- Status-based filtering and display
- Queue statistics: total, waiting, in-consultation, completed counts, average wait time

**Type Safety**:
- Zod schemas for runtime validation (`insertPatientSchema`)
- TypeScript interfaces derived from Drizzle schema
- Shared types between client and server via `@shared` alias

### Build System

**Development**:
- Vite dev server with HMR for rapid iteration
- Express server proxies to Vite middleware in dev mode
- TypeScript type checking without emission (`noEmit: true`)
- Path aliases for clean imports (`@/`, `@shared/`, `@assets/`)

**Production**:
- Vite builds optimized client bundle to `dist/public`
- esbuild bundles server code to `dist/index.js`
- Static file serving from Express in production
- Single deployment artifact containing both client and server

**Why This Approach**:
- Unified development experience with single `npm run dev` command
- Fast HMR for frontend changes
- Server-side rendering not needed (client-side only)
- Simplified deployment (single process, single port)

## External Dependencies

### Core Framework Dependencies
- **React 18+**: UI framework with concurrent features
- **Express.js**: HTTP server and API routing
- **Vite**: Build tool and dev server with fast HMR
- **TypeScript**: Type safety across full stack

### UI Component Libraries
- **shadcn/ui**: Accessible component primitives (installed via components.json config)
- **Radix UI**: Unstyled, accessible component primitives (~20 packages)
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent iconography

### Data Management
- **Drizzle ORM** (v0.39.1): Type-safe database toolkit (prepared for PostgreSQL)
- **Drizzle-Zod**: Schema validation integration
- **@neondatabase/serverless**: Postgres driver (configured but not actively used)
- **TanStack Query** (v5): Async state management for API data

### Real-Time Communication
- **ws**: WebSocket server implementation
- **connect-pg-simple**: PostgreSQL session store (configured but inactive with in-memory storage)

### Form Handling & Validation
- **React Hook Form**: Form state management
- **@hookform/resolvers**: Validation resolver for Zod schemas
- **Zod**: Schema validation library

### Routing & Navigation
- **Wouter**: Lightweight client-side routing (hook-based, ~1.2KB)

### Utilities
- **date-fns**: Date manipulation and formatting
- **clsx** + **tailwind-merge**: Conditional className utilities
- **class-variance-authority**: Component variant management
- **nanoid**: Unique ID generation

### Development Tools
- **tsx**: TypeScript execution for development server
- **esbuild**: Server bundling for production
- **Replit plugins**: Runtime error overlay, cartographer, dev banner (dev only)

### Database Configuration
- PostgreSQL connection configured via `DATABASE_URL` environment variable
- Drizzle migrations directory: `./migrations`
- Schema file: `./shared/schema.ts`
- Database provisioning expected but not required for current in-memory implementation

**Note**: The application is currently using in-memory storage but has PostgreSQL infrastructure configured via Drizzle ORM. When persistence is needed, simply provision a Postgres database and set `DATABASE_URL` - no code changes required to the business logic layer.