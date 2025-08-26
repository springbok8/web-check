# Web-Check Development Guide

## Build/Test Commands
- `yarn build` - Type check and build for production
- `yarn dev` - Start both backend API server (port 3001) and Astro frontend
- `yarn dev:api` - Start backend API server only 
- `yarn dev:astro` - Start Astro frontend only
- `yarn start` - Start production server (requires build first)
- `astro check` - Type checking only

## Architecture
Web-Check is a full-stack web analysis tool with:
- **Backend**: Express.js API server (`server.js`) with individual analysis endpoints in `/api/`
- **Frontend**: Astro + React + Svelte hybrid app in `/src/`
- **Multi-platform**: Supports Vercel, Netlify, Cloudflare, Node.js deployment
- **Components**: Mixed React (`.tsx`) and Svelte (`.svelte`) components

## Code Style & Conventions
- **TypeScript**: Strict mode enabled, use explicit types
- **Imports**: Use path aliases (`@/`, `@components/`, `@layouts/`, `@pages/`, `@styles/`, `@assets/`)
- **API**: Individual analysis functions in `/api/` with common middleware in `_common/`
- **Components**: Svelte for simple UI, React for complex interactions
- **Naming**: camelCase for variables/functions, PascalCase for components
- **Environment**: Support multiple deployment platforms via `PLATFORM` env var
