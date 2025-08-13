# Invoice Generator Application

## Overview

This is a full-stack invoice generator application built with React, Express, and PostgreSQL. The application allows users to create, edit, and manage professional invoices with features like PDF generation, file uploads, and real-time preview. It uses a modern tech stack with TypeScript, Tailwind CSS, and shadcn/ui components for a polished user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: React hooks for local state, TanStack Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **PDF Generation**: jsPDF for client-side PDF creation

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **File Handling**: Multer for image uploads with memory storage
- **API Design**: RESTful endpoints with JSON responses
- **Error Handling**: Centralized error middleware with status codes
- **Development Tools**: Hot reload with Vite integration in development

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Backup Storage**: In-memory storage class for development/testing

### Database Schema Design
- **Invoices Table**: Comprehensive invoice data including company info, customer details, line items (JSON), tax calculations, and metadata
- **Line Items**: Stored as JSON array within invoice records for flexibility
- **Validation**: Zod schemas for runtime type checking and API validation

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **File Security**: Image upload restrictions with MIME type validation and size limits

### API Structure
- **Invoice Management**: Full CRUD operations (`GET /api/invoices`, `POST /api/invoices`, etc.)
- **File Upload**: Multipart form handling for company logos
- **Error Responses**: Consistent JSON error format with appropriate HTTP status codes
- **Request Logging**: Automatic API request/response logging with timing

### Build and Deployment
- **Development**: Concurrent Vite dev server with Express backend
- **Production Build**: Vite builds frontend to `dist/public`, esbuild bundles backend to `dist/index.js`
- **Static Files**: Express serves built frontend assets in production
- **Type Checking**: Shared TypeScript configuration across client/server/shared modules

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting via `@neondatabase/serverless`
- **Connection Management**: Environment-based database URL configuration

### UI and Styling
- **Radix UI**: Comprehensive set of unstyled, accessible components
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Utility for creating component variants

### Development Tools
- **Replit Integration**: Runtime error modal and cartographer plugins for Replit environment
- **Vite Plugins**: React support, error overlays, and development tooling
- **TypeScript**: Full type safety across the entire application stack

### File Processing
- **Multer**: Express middleware for handling multipart/form-data file uploads
- **Image Validation**: MIME type checking and file size limits for security

### PDF Generation
- **jsPDF**: Client-side PDF generation for invoice downloads
- **Date Formatting**: date-fns for consistent date handling and formatting

### Form Management
- **React Hook Form**: Performant forms with minimal re-renders
- **Hookform Resolvers**: Integration with Zod for schema validation
- **Zod**: Runtime type validation and schema definition