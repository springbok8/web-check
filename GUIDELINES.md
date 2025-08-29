# Web-Check Guidelines

## Overview

Web-Check is a comprehensive, open-source intelligence (OSINT) tool for analyzing websites and domains. It provides detailed insights into website infrastructure, security configurations, performance metrics, and potential vulnerabilities.

## Purpose & Philosophy

The core philosophy is simple: **feed Web-Check a URL and let it gather, collate, and present a broad array of open data for analysis**. The tool helps:

- **Security Researchers**: Identify potential attack vectors and security measures
- **Developers**: Optimize server responses, configure redirects, manage cookies
- **System Administrators**: Fine-tune DNS records and server configurations
- **Penetration Testers**: Conduct reconnaissance and infrastructure mapping
- **General Users**: Understand underlying technologies of websites

## Core Features

Web-Check performs 30+ different checks across multiple categories:

### Certificate Transparency (New Feature)
The Certificate Transparency feature queries public CT logs to discover subdomains and certificates associated with a target domain. This powerful OSINT tool can reveal:

- **Hidden Subdomains**: Services not publicly linked or advertised
- **Development/Staging Environments**: Internal testing infrastructure
- **Certificate History**: Historical certificate issuance patterns
- **Certificate Authorities**: Organizations issuing certificates for the domain
- **Active vs Expired Certificates**: Current security posture assessment

**Use Cases:**
- Asset discovery for security assessments
- Attack surface mapping
- Subdomain enumeration for penetration testing
- Certificate management auditing
- Historical infrastructure analysis

### Network & Infrastructure
- **IP Information**: Server location, hosting provider, network details
- **DNS Records**: A, AAAA, MX, TXT, CNAME, NS records analysis
- **SSL/TLS Analysis**: Certificate chain, encryption protocols, security grades
- **Port Scanning**: Open ports and running services detection
- **Traceroute**: Network path analysis to target server

### Security Analysis
- **HTTP Security Headers**: HSTS, CSP, X-Frame-Options analysis
- **DNSSEC**: DNS security extensions validation
- **Security.txt**: Security disclosure policy detection
- **Certificate Transparency**: Subdomain discovery via CT logs for OSINT
- **Firewall Detection**: WAF and security appliance identification
- **Threat Intelligence**: Known malicious activity detection

### Content & SEO
- **Social Media Tags**: Open Graph, Twitter Card metadata
- **Robots.txt**: Crawling rules and restrictions
- **Sitemap**: Site structure and indexable content
- **Linked Pages**: Internal and external link analysis
- **Screenshot**: Visual representation of the website

### Performance & Analytics
- **Page Quality**: Performance metrics and optimization suggestions
- **Carbon Footprint**: Environmental impact assessment
- **Technology Stack**: Framework, CMS, and library detection
- **Cookies**: Session management and tracking analysis

## Usage Guidelines

### Ethical Use
- **Only analyze websites you own or have explicit permission to test**
- Respect rate limits and avoid overwhelming target servers
- Use responsibly for legitimate security research and optimization
- Do not use for malicious reconnaissance or unauthorized testing

### Best Practices
1. **Start with basic checks** before running comprehensive scans
2. **Verify results** through multiple sources when possible
3. **Document findings** for future reference and comparison
4. **Respect privacy** and data protection regulations
5. **Follow responsible disclosure** for any vulnerabilities found

### Rate Limiting
- The tool implements rate limiting to prevent abuse
- Some checks use external APIs with their own limits
- Consider deploying your own instance for heavy usage
- API keys can be configured for enhanced functionality

## Technical Architecture

### Frontend
- **Framework**: Astro with React and Svelte components
- **Styling**: Emotion CSS-in-JS with responsive design
- **Routing**: React Router for client-side navigation
- **Charts**: Recharts for data visualization

### Backend
- **Runtime**: Node.js with Express server
- **APIs**: RESTful endpoints for each check type
- **Security**: CORS protection and rate limiting
- **Deployment**: Docker, Netlify, Vercel, or manual deployment

### API Structure
Each check is implemented as a separate API endpoint:
```
/api/get-ip                    - IP address resolution
/api/ssl                       - SSL certificate analysis
/api/dns                       - DNS record lookup
/api/headers                   - HTTP header analysis
/api/ports                     - Port scanning
/api/screenshot                - Website screenshot
/api/certificate-transparency  - Certificate Transparency logs
... (30+ endpoints)
```

## Configuration

### Environment Variables
Optional configuration for enhanced functionality:

**API Keys** (for extended features):
- `SHODAN_API_KEY` - Enhanced port scanning
- `SECURITY_TRAILS_API_KEY` - DNS history
- `BUILT_WITH_API_KEY` - Technology detection
- `GOOGLE_CLOUD_API_KEY` - Additional services

**Rate Limiting**:
- `API_TIMEOUT_LIMIT` - Request timeout (default: 10s)
- `API_CORS_ORIGIN` - CORS origin configuration

**Features**:
- `DISABLE_GUI` - API-only mode
- `PORT` - Custom port (default: 3000)

### Deployment Options

1. **Netlify**: One-click deployment with serverless functions
2. **Vercel**: Edge deployment with automatic scaling
3. **Docker**: Containerized deployment for any environment
4. **Manual**: Traditional server deployment with Node.js

## Development Guidelines

### Code Structure
```
├── api/                 # Backend API endpoints
├── src/                 # Frontend source code
│   ├── components/      # Reusable UI components
│   ├── pages/          # Route pages
│   ├── styles/         # Global styles
│   └── web-check-live/ # Main application logic
├── public/             # Static assets
└── dist/               # Built application
```

### Adding New Checks
1. Create new API endpoint in `/api/`
2. Add frontend component in `/src/components/`
3. Update documentation in `/src/utils/docs.ts`
4. Add routing and integration
5. Test thoroughly before deployment

### Testing
- Test all checks with various website types
- Verify error handling for edge cases
- Ensure responsive design across devices
- Validate API rate limiting and timeouts

## Security Considerations

### Data Privacy
- No personal data collection or logging
- Minimal analytics (only page visits)
- Self-hosted error logging for debugging
- No IP address or browser fingerprinting

### Responsible Usage
- Implement proper rate limiting
- Validate all user inputs
- Sanitize outputs to prevent XSS
- Use HTTPS for all communications
- Regular security updates and patches

## Support & Community

### Getting Help
- **GitHub Issues**: Bug reports and feature requests
- **Documentation**: Comprehensive guides and examples
- **Community**: Active development and user community

### Contributing
- Fork the repository and create feature branches
- Follow existing code style and conventions
- Add tests for new functionality
- Update documentation for changes
- Submit pull requests for review

## License & Legal

- **License**: MIT License - free for commercial and personal use
- **Attribution**: © Alicia Sykes - original creator
- **Fair Use**: Respect target websites and follow ethical guidelines
- **Compliance**: Ensure compliance with local laws and regulations

---

**Remember**: Web-Check is a powerful tool that should be used responsibly and ethically. Always ensure you have proper authorization before analyzing websites you don't own.
