# Overview

This is a comprehensive speech training and debate practice application called "Vocalis" that combines AI-powered speech analysis with structured debate practice. The application helps users improve their public speaking, debate skills, and accent training through interactive sessions with real-time feedback and progress tracking.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built using React with TypeScript, utilizing a modern component-based architecture. The application uses Vite as the build tool and development server, providing fast hot module replacement and optimized builds. The UI is built with shadcn/ui components based on Radix UI primitives, styled with Tailwind CSS for a consistent and responsive design system.

**Routing and Navigation**: Implements client-side routing using Wouter, a lightweight routing library. The main routes include home, dashboard, and Lincoln-Douglas practice pages, with authentication guards protecting private routes.

**State Management**: Uses React Query (TanStack Query) for server state management, providing caching, synchronization, and background updates. Local component state is managed with React hooks.

**Authentication Flow**: Integrates Firebase Authentication for user management, with custom auth service layer that handles sign-in, sign-up, and session management. The authentication state is managed globally and persists across page refreshes.

**Real-time Features**: Implements audio recording and visualization components for speech practice sessions, with custom audio processing and visualization using Web Audio API.

## Backend Architecture
The backend follows a RESTful API architecture built with Express.js and TypeScript, providing clean separation between routing, business logic, and data access layers.

**API Structure**: RESTful endpoints organized by resource type (users, debate sessions, user progress) with proper HTTP method usage and status codes. Routes are modularized and use middleware for request processing and error handling.

**Data Access Layer**: Implements a storage interface pattern with DatabaseStorage class, providing abstraction over database operations and enabling easy testing and potential database swapping.

**Session Management**: Uses PostgreSQL-based session storage with connect-pg-simple for persistent user sessions.

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations and schema management.

**Schema Design**: Well-structured relational schema with three main entities:
- Users: Authentication and profile information
- Debate Sessions: Practice session records with audio URLs and feedback
- User Progress: Module-based progress tracking with metrics

**Database Configuration**: Uses Neon Database (serverless PostgreSQL) for cloud hosting, with connection pooling for optimal performance.

**Migration Strategy**: Drizzle Kit handles database migrations and schema changes, with configuration for development and production environments.

## Authentication and Authorization
**Firebase Integration**: Uses Firebase Authentication for secure user management, supporting email/password authentication with potential for extending to social logins.

**Session Management**: Implements hybrid approach with Firebase tokens for authentication and PostgreSQL sessions for application state persistence.

**User Data Sync**: Custom service layer synchronizes Firebase user data with application database, creating local user records linked to Firebase UIDs.

## External Dependencies
**Speech Processing**: Integrates Web Audio API for real-time audio capture and analysis during practice sessions, with custom visualization components for audio feedback.

**UI Component Library**: Built on shadcn/ui (Radix UI primitives) providing accessible, customizable components with consistent design tokens.

**Development Tools**: Uses Replit-specific plugins for development environment integration, including error overlay and cartographer for enhanced debugging.

**Build and Deployment**: Vite handles frontend bundling with esbuild for server-side compilation, optimized for both development and production environments.