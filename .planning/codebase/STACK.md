# Technology Stack

**Analysis Date:** 2026-03-31

## Languages

**Primary:**
- TypeScript 5.4.5 - All application code and configuration
- JSX/TSX - React component definitions

**Secondary:**
- JavaScript - Build and configuration files (Vite, Tailwind)
- CSS - Styling via Tailwind and PostCSS

## Runtime

**Environment:**
- Node.js (version specified in package-lock.json)
- Browser runtime for React application

**Package Manager:**
- npm - Package and dependency management
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**
- React 19.0.0 - UI library and component framework
- React DOM 19.0.0 - DOM rendering for React

**Build & Dev:**
- Vite 5.2.11 - Fast build tool and dev server (config: `vite.config.ts`)
- TypeScript 5.4.5 - Static type checking and compilation

**Styling:**
- Tailwind CSS 3.4.3 - Utility-first CSS framework (config: `tailwind.config.js`)
- PostCSS 8.4.38 - CSS processing (config: `postcss.config.js`)
- Autoprefixer 10.4.19 - Vendor prefix automation

## Key Dependencies

**Critical:**
- @google/generative-ai 0.24.1 - Google Gemini AI API integration for chat assistant
- recharts 2.13.0 - Charting library for financial data visualization
- lucide-react 0.453.0 - Icon library for UI components
- jspdf 4.0.0 - PDF generation for reports

**Development:**
- @types/react 19.0.0 - TypeScript definitions for React
- @types/react-dom 19.0.0 - TypeScript definitions for React DOM
- @types/node 25.0.3 - TypeScript definitions for Node.js
- @vitejs/plugin-react 4.3.0 - Vite plugin for React support

## Configuration

**Environment:**
- `.env.local` - Local environment file (contains `GEMINI_API_KEY` placeholder)
- `API_KEY` environment variable - Required for Google Gemini integration (exposed via `vite.config.ts` define option)
- Vercel Environment Variables - Recommended for production deployment

**Build:**
- `vite.config.ts` - Vite build and dev server configuration with React plugin
- `tsconfig.json` - TypeScript compiler options (ES2022 target, React JSX mode)
- `tailwind.config.js` - Tailwind CSS content scanning for components and pages
- `postcss.config.js` - PostCSS plugins for Tailwind and autoprefixing

## Platform Requirements

**Development:**
- Node.js (LTS recommended)
- npm or compatible package manager
- Modern browser with ES2022 support
- Service Worker support for PWA features

**Production:**
- Vercel (primary deployment target per `vercel.json`)
- Static hosting capable of serving SPA with rewrites
- Environment variables: `API_KEY` for Gemini integration

## File Structure

**Entry Points:**
- `index.html` - HTML entry point
- `index.tsx` - React root initialization and Service Worker registration
- `App.tsx` - Main application component

**Source Code:**
- `src/` or root-level TypeScript files compiled by Vite
- Components in `components/` directory
- Pages in `pages/` directory
- Services in `services/` directory
- Hooks in `hooks/` directory

---

*Stack analysis: 2026-03-31*
