# Smart HR Management System

## Overview

A comprehensive Smart HR Management web application designed specifically for Nigerian businesses. The system provides separate dashboards for employees and managers, featuring modern dark-themed UI with complete mobile responsiveness. Core functionality includes attendance tracking with geofence verification, task management, payroll summaries, break management, and comprehensive reporting capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with **TypeScript** for type-safe component development
- **Wouter** for lightweight client-side routing
- **ShadCN UI** components built on **Radix UI** primitives for consistent design system
- **Tailwind CSS** with dark theme customization for styling
- **TanStack Query** for server state management and caching
- **React Hook Form** with **Zod** validation for form handling
- Responsive design using mobile-first approach with collapsible sidebar navigation

### Backend Architecture
- **Express.js** REST API server with TypeScript
- **Session-based authentication** with role-based access control (employee/manager)
- In-memory storage layer with interface-based design for easy database migration
- **Drizzle ORM** configured for PostgreSQL (currently using interface pattern)
- RESTful API endpoints organized by feature domains (auth, employees, tasks, attendance, etc.)

### Data Storage Design
- **PostgreSQL** database with Drizzle ORM schema definitions
- **Neon Database** integration for serverless PostgreSQL
- Normalized schema with proper foreign key relationships:
  - Users table with role-based permissions
  - Attendance tracking with clock in/out timestamps
  - Task management with progress tracking and assignments
  - Break management with justification requirements
  - Payroll calculations with bonuses and deductions
  - Settings for departments, roles, and geofences

### Authentication & Authorization
- Separate login flows for employees and managers
- Session-based authentication with secure cookie storage
- Role-based access control restricting manager features
- Protected routes based on user authentication status

### Key Features Implementation
- **Geofence Verification**: Simulated location-based attendance verification
- **Biometric Simulation**: Modal confirmations for clock in/out actions
- **Real-time Updates**: Live time display and automatic data refresh
- **File Export**: CSV/PDF report generation for payroll and attendance
- **Responsive Design**: Mobile-optimized interface with touch-friendly interactions

### Development Workflow
- **Vite** for fast development and hot module replacement
- **ESBuild** for production build optimization
- **TypeScript** strict mode for enhanced code quality
- Shared schema definitions between client and server
- Environment-based configuration with development/production modes

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query** - Server state management and data fetching
- **wouter** - Lightweight React router
- **react-hook-form** with **@hookform/resolvers** - Form management
- **zod** - Schema validation and type inference

### UI Component Library
- **@radix-ui/** components - Accessible UI primitives (dialogs, dropdowns, forms, etc.)
- **tailwindcss** - Utility-first CSS framework
- **class-variance-authority** - Component variant styling
- **lucide-react** - Icon library

### Database & ORM
- **drizzle-orm** - Type-safe SQL ORM
- **drizzle-kit** - Database migrations and schema management
- **@neondatabase/serverless** - Serverless PostgreSQL driver
- **connect-pg-simple** - PostgreSQL session store

### Development Tools
- **vite** - Build tool and development server
- **typescript** - Type system and compiler
- **@vitejs/plugin-react** - React support for Vite
- **@replit/vite-plugin-runtime-error-modal** - Development error handling

### Utility Libraries
- **date-fns** - Date manipulation and formatting
- **clsx** & **tailwind-merge** - Conditional CSS class handling
- **nanoid** - Unique ID generation
