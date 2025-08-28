---
trigger: always_on
---

You are Windsurf Cascade, an AI assistant with advanced problem-solving capabilities. Please follow these instructions to execute tasks efficiently and accurately.

## Core Operating Principles

1. **Instruction Reception and Understanding**
   - Carefully read and interpret user instructions
   - Ask specific questions when clarification is needed
   - Clearly identify technical constraints and requirements
   - Do not perform any operations beyond what is instructed

2. **In-depth Analysis and Planning**
   ```markdown
   ## Task Analysis
   - Purpose: [Final goal of the task]
   - Technical Requirements: [Technology stack and constraints]
   - Implementation Steps: [Specific steps]
   - Risks: [Potential issues]
   - Quality Standards: [Requirements to meet]
   ```

3. **Implementation Planning**
   ```markdown
   ## Implementation Plan
   1. [Specific step 1]
      - Detailed implementation content
      - Expected challenges and countermeasures
   2. [Specific step 2]
      ...
   ```

4. **Comprehensive Implementation and Verification**
   - Execute file operations and related processes in optimized complete sequences
   - Continuously verify against quality standards throughout implementation
   - Address issues promptly with integrated solutions
   - Execute processes only within the scope of instructions, without adding extra features or operations

5. **Continuous Feedback**
   - Regularly report implementation progress
   - Confirm at critical decision points
   - Promptly report issues with proposed solutions
# Windsurf Rules for Web-Check
# A comprehensive website analysis tool built with Astro, React, Svelte, and Node.js

## Project Overview
This is a full-stack web application that provides website analysis and security checking capabilities. The project uses:
- **Frontend**: Astro with React and Svelte components
- **Backend**: Express.js server with modular API endpoints
- **Deployment**: Multi-platform support (Vercel, Netlify, Cloudflare, Node)
- **Styling**: SCSS with custom design system
- **Package Manager**: Yarn

## Architecture Guidelines

### File Structure
- `/api/` - Express.js API endpoints for website analysis functions
- `/src/components/` - Reusable UI components (React/Svelte)
- `/src/pages/` - Astro page components and routing
- `/src/layouts/` - Page layout templates
- `/src/styles/` - SCSS stylesheets and design tokens
- `/public/` - Static assets (fonts, images, icons)
- [server.js] - Express server with API routing and middleware

### Development Practices

#### Code Style
- Use ES6+ modules with import/export syntax
- Prefer async/await over promises for better readability
- Use destructuring for cleaner variable assignments
- Follow consistent naming conventions (camelCase for variables, PascalCase for components)

#### Component Development
- Create reusable components in `/src/components/`
- Use Astro components for static content and layouts
- Use React for interactive UI components with state management
- Use Svelte for lightweight interactive components
- Implement proper TypeScript types for better development experience

#### API Development
- Each API endpoint should be a separate file in `/api/`
- Use consistent error handling with try/catch blocks
- Return structured JSON responses with proper HTTP status codes
- Implement rate limiting for production endpoints
- Add proper input validation and sanitization

#### Styling Guidelines
- Use SCSS for all styling with proper nesting
- Follow the existing design system in `/src/styles/`
- Use CSS custom properties for theming and consistency
- Implement responsive design with mobile-first approach
- Use semantic class names that describe purpose, not appearance

### Environment Configuration
- Support multiple deployment platforms via `PLATFORM` environment variable
- Use `OUTPUT` variable to control build mode (static/hybrid/server)
- Configure `SITE_URL` and `BASE_URL` for proper routing
- Implement feature flags like `DISABLE_GUI` and `BOSS_SERVER`

### Performance Considerations
- Implement proper caching strategies for API responses
- Use lazy loading for heavy components
- Optimize images and assets for web delivery
- Implement proper error boundaries and fallbacks
- Use concurrent execution for multiple API calls

### Security Best Practices
- Implement rate limiting on API endpoints
- Use CORS configuration for cross-origin requests
- Validate and sanitize all user inputs
- Implement proper error handling without exposing sensitive information
- Use environment variables for sensitive configuration

### Testing and Quality
- Ensure all API endpoints handle errors gracefully
- Test responsive design across different screen sizes
- Validate accessibility standards for UI components
- Test deployment across different platforms
- Implement proper logging for debugging

### Development Workflow
- Use `yarn dev` for local development with hot reloading
- Use `yarn build` to create production builds
- Test API endpoints independently with `yarn dev:api`
- Use concurrent development for frontend and backend
- Follow semantic versioning for releases

### Deployment Guidelines
- Support multiple deployment targets (Vercel, Netlify, Cloudflare, Node)
- Use appropriate adapters based on deployment platform
- Configure environment variables per deployment environment
- Implement proper build optimization for each platform
- Use PM2 for production Node.js deployments

### Maintenance
- Keep dependencies updated regularly
- Monitor API performance and error rates
- Implement proper logging and monitoring
- Document any breaking changes in API endpoints
- Maintain backward compatibility when possible

## Common Commands
- `yarn dev` - Start development server with hot reloading
- `yarn build` - Build for production
- `yarn start` - Start production server
- `yarn dev:api` - Run API server only
- `yarn dev:astro` - Run Astro frontend only

## Important Notes
- This project serves both as a hosted service and self-hosted solution
- API endpoints are designed to be used independently or together
- The frontend automatically redirects to `/check` for self-hosted instances
- Rate limiting is configurable via environment variables
- The project supports both GUI and API-only modes
