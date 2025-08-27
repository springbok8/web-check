# Web-Check Development Guidelines

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Development Setup](#development-setup)
4. [Code Organization](#code-organization)
5. [API Development](#api-development)
6. [Frontend Development](#frontend-development)
7. [Security Guidelines](#security-guidelines)
8. [Testing Guidelines](#testing-guidelines)
9. [Deployment Guidelines](#deployment-guidelines)
10. [Contributing Guidelines](#contributing-guidelines)

## Project Overview

Web-Check is a comprehensive OSINT (Open Source Intelligence) tool for website analysis. It provides security researchers, developers, and site owners with detailed insights into website infrastructure, security configurations, and potential vulnerabilities.

### Key Features
- **Multi-platform Analysis**: IP info, SSL certificates, DNS records, security headers
- **Performance Metrics**: Lighthouse-based quality assessments
- **Security Scanning**: Malware detection, firewall analysis, vulnerability assessment
- **Technology Detection**: Stack analysis, feature detection
- **Infrastructure Mapping**: Server location, hosting provider, network topology

## Architecture

### Technology Stack
- **Frontend**: Astro + React + Svelte + TypeScript
- **Backend**: Node.js + Express
- **Styling**: Emotion/Styled Components + SCSS
- **Deployment**: Multi-platform (Netlify, Vercel, Docker, Self-hosted)

### Application Structure
```
├── api/                    # Backend API endpoints
│   ├── _common/           # Shared middleware and utilities
│   └── *.js              # Individual API handlers
├── src/                   # Frontend source code
│   ├── components/        # Reusable UI components
│   ├── layouts/          # Page layouts
│   ├── pages/            # Astro pages
│   ├── styles/           # Global styles
│   └── web-check-live/   # React SPA components
├── public/               # Static assets
└── dist/                # Build output
```

## Development Setup

### Prerequisites
- Node.js 18+ and Yarn
- Git for version control
- Optional: Docker for containerized development

### Environment Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/Lissy93/web-check.git
   cd web-check
   ```

2. Install dependencies:
   ```bash
   yarn install
   ```

3. Set up environment variables (optional):
   ```bash
   cp .env.example .env
   # Configure API keys as needed
   ```

4. Start development servers:
   ```bash
   # Full stack development
   yarn dev

   # API only
   yarn dev:api

   # Frontend only
   yarn dev:astro
   ```

### Environment Variables
Key environment variables for enhanced functionality:

**API Keys & Credentials:**
- `GOOGLE_CLOUD_API_KEY` - For quality metrics via PageSpeed Insights
- `REACT_APP_SHODAN_API_KEY` - For hostname discovery
- `REACT_APP_WHO_API_KEY` - For enhanced WHOIS data
- `CLOUDMERSIVE_API_KEY` - For threat detection

**Configuration:**
- `PORT` - Server port (default: 3000)
- `API_ENABLE_RATE_LIMIT` - Enable API rate limiting
- `API_TIMEOUT_LIMIT` - Request timeout in milliseconds
- `API_CORS_ORIGIN` - CORS allowed origins
- `DISABLE_GUI` - Disable frontend (API-only mode)

## Code Organization

### File Naming Conventions
- **API files**: `kebab-case.js` (e.g., `dns-records.js`)
- **React components**: `PascalCase.tsx` (e.g., `DnsRecords.tsx`)
- **Astro components**: `PascalCase.astro` (e.g., `HeroForm.astro`)
- **Utility files**: `camelCase.js` (e.g., `middleware.js`)
- **Style files**: `kebab-case.scss` (e.g., `global-styles.scss`)

### Directory Structure Guidelines
- Keep related components together
- Separate concerns (API, UI, utilities)
- Use index files for clean imports
- Group by feature when appropriate

## API Development

### API Handler Pattern
All API endpoints follow a consistent pattern:

```javascript
import middleware from './_common/middleware.js';

const handlerFunction = async (url, event, context) => {
  // Input validation
  if (!url) {
    throw new Error('URL parameter is required');
  }

  // API key validation (if required)
  const apiKey = process.env.REQUIRED_API_KEY;
  if (!apiKey) {
    throw new Error('API key is required');
  }

  try {
    // Main logic here
    const result = await performAnalysis(url);
    return result;
  } catch (error) {
    throw new Error(`Analysis failed: ${error.message}`);
  }
};

export const handler = middleware(handlerFunction);
export default handler;
```

### API Guidelines
1. **Always use the middleware wrapper** for consistent error handling
2. **Validate inputs early** and provide clear error messages
3. **Handle API key requirements** gracefully with informative errors
4. **Use try-catch blocks** for external API calls
5. **Return consistent data structures** across endpoints
6. **Implement proper timeout handling** for long-running operations
7. **Follow RESTful principles** where applicable

### Error Handling
- Use descriptive error messages
- Include context about what failed
- Handle network timeouts gracefully
- Provide fallback behavior when possible

### Adding New API Endpoints
1. Create new file in `/api` directory
2. Follow the handler pattern above
3. Add to webpack config if needed for AWS deployment
4. Update API documentation
5. Add corresponding frontend component

## Frontend Development

### Component Architecture
The frontend uses a hybrid approach:
- **Astro pages** for static/marketing content
- **React SPA** for the main application functionality
- **Shared components** for consistency

### React Component Guidelines
```typescript
import styled from '@emotion/styled';
import { type ReactNode } from 'react';
import colors from 'web-check-live/styles/colors';

interface ComponentProps {
  data: any;
  title: string;
  actionButtons?: ReactNode;
}

const StyledComponent = styled.div`
  background: ${colors.backgroundLighter};
  border-radius: 6px;
  padding: 1rem;
`;

const MyComponent = ({ data, title, actionButtons }: ComponentProps): JSX.Element => {
  return (
    <StyledComponent>
      <h3>{title}</h3>
      {/* Component content */}
      {actionButtons}
    </StyledComponent>
  );
};

export default MyComponent;
```

### Styling Guidelines
1. **Use emotion/styled-components** for component-specific styles
2. **Import colors from the theme** (`web-check-live/styles/colors`)
3. **Follow responsive design patterns** with CSS Grid/Flexbox
4. **Maintain consistent spacing** using theme values
5. **Use semantic HTML elements** for accessibility

### State Management
- Use React hooks for local state
- Prop drilling for simple data flow
- Context API for shared state when needed
- Avoid complex state management libraries unless necessary

### TypeScript Guidelines
1. **Define interfaces** for all props and data structures
2. **Use strict typing** - avoid `any` when possible
3. **Export types** that might be reused
4. **Use generic types** for reusable components
5. **Leverage type inference** where appropriate

## Security Guidelines

### API Security
1. **Validate all inputs** before processing
2. **Sanitize URLs** using the `normalizeUrl` utility
3. **Implement rate limiting** for production deployments
4. **Use HTTPS** for all external API calls
5. **Store API keys securely** in environment variables
6. **Never expose sensitive data** in client-side code

### Frontend Security
1. **Sanitize user inputs** before display
2. **Use CSP headers** for XSS protection
3. **Validate data** received from APIs
4. **Implement proper error boundaries**
5. **Avoid inline scripts** and styles

### Data Handling
1. **Don't log sensitive information**
2. **Implement proper CORS policies**
3. **Use secure headers** (HSTS, X-Frame-Options, etc.)
4. **Validate file uploads** if implemented
5. **Implement proper session management**

## Testing Guidelines

### Unit Testing
- Test individual functions and components
- Mock external dependencies
- Focus on business logic and edge cases
- Aim for high code coverage on critical paths

### Integration Testing
- Test API endpoints end-to-end
- Verify data flow between components
- Test error handling scenarios
- Validate external service integrations

### Testing Best Practices
1. **Write tests before fixing bugs**
2. **Test error conditions** as well as success paths
3. **Use descriptive test names**
4. **Keep tests isolated** and independent
5. **Mock external services** to avoid flaky tests

### Recommended Testing Tools
- **Jest** for unit testing
- **React Testing Library** for component testing
- **Supertest** for API testing
- **Playwright** for E2E testing

## Deployment Guidelines

### Build Process
```bash
# Production build
yarn build

# Start production server
yarn start
```

### Platform-Specific Deployments

#### Netlify
- Automatic deployment from Git
- Environment variables in Netlify dashboard
- Functions automatically deployed from `/api`

#### Vercel
- Zero-config deployment
- Environment variables in Vercel dashboard
- Serverless functions from `/api`

#### Docker
```bash
# Build image
docker build -t web-check .

# Run container
docker run -p 3000:3000 web-check
```

#### Self-Hosted
- Use PM2 for process management
- Configure reverse proxy (nginx/Apache)
- Set up SSL certificates
- Configure environment variables

### Environment Configuration
1. **Use environment-specific configs**
2. **Never commit secrets** to version control
3. **Document required environment variables**
4. **Use secure secret management** in production
5. **Implement health checks** for monitoring

## Contributing Guidelines

### Code Quality
1. **Follow existing patterns** and conventions
2. **Write self-documenting code** with clear variable names
3. **Add comments** for complex logic
4. **Keep functions small** and focused
5. **Use consistent formatting** (Prettier recommended)

### Git Workflow
1. **Create feature branches** from main
2. **Use descriptive commit messages**
3. **Keep commits atomic** and focused
4. **Rebase before merging** to maintain clean history
5. **Add tests** for new features

### Pull Request Process
1. **Describe changes clearly** in PR description
2. **Include screenshots** for UI changes
3. **Update documentation** as needed
4. **Ensure tests pass** before requesting review
5. **Address review feedback** promptly

### Documentation
1. **Update README** for setup changes
2. **Document new API endpoints**
3. **Add inline comments** for complex logic
4. **Update configuration examples**
5. **Maintain changelog** for releases

---

For questions or clarifications about these guidelines, please open an issue or start a discussion in the repository.
