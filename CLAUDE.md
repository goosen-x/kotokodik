# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15.5.4 MVP template using the App Router architecture, TypeScript, and Tailwind CSS v4. Created with create-next-app, it provides a modern foundation for rapid MVP development.

## Development Commands

```bash
npm run dev      # Start development server with Turbopack (http://localhost:3000)
npm run build    # Create production build with Turbopack
npm run start    # Start production server
npm run lint     # Run Biome linter
npm run format   # Format code with Biome
```

## Architecture

### Technology Stack
- **Framework**: Next.js 15.5.4 with App Router
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS v4 with PostCSS + tw-animate-css for animations
- **Code Quality**: Biome.js for linting and formatting
- **Fonts**: Geist Sans & Mono (auto-optimized)
- **UI Utilities**: 
  - clsx & tailwind-merge for className management
  - class-variance-authority for component variants
  - lucide-react for icons

### Project Structure
```
app/              # App Router directory
├── layout.tsx    # Root layout with font setup
├── page.tsx      # Homepage component
├── globals.css   # Global styles + Tailwind directives + theme variables
└── favicon.ico   # Site favicon
```

### Key Patterns
- **App Router**: All routing through the `app/` directory
- **Server Components**: Default for all components unless marked with 'use client'
- **Turbopack**: Enabled for faster builds and development
- **Path Aliases**: Use `@/*` to import from project root

### Styling Architecture
- Tailwind CSS v4 with inline theme configuration
- CSS custom properties for comprehensive theme system (colors, radius, charts, sidebar)
- Dark mode support with `.dark` class variant
- Responsive utilities following Tailwind conventions
- Animation library integrated via tw-animate-css
- Color system using OKLCH color space for better color manipulation

### TypeScript Configuration
- Target: ES2017
- Module Resolution: Bundler
- Strict mode enabled
- JSX: Preserve (handled by Next.js)

## Important Notes

- **No test framework installed** - Add Jest/Vitest as needed
- **Biome.js instead of ESLint/Prettier** - Single tool for formatting and linting
- **React 19.1.0** - Latest React version with new features
- **No API routes defined** - Add to `app/api/` as needed
- **Theme System**: Comprehensive CSS variables setup for consistent theming across light/dark modes