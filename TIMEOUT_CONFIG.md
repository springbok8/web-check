# Web-Check Timeout Configuration

This document describes the timeout and retry configuration options available in Web-Check to help resolve issues with analysis sections that consistently fail or timeout.

## Global Configuration

### API_TIMEOUT_LIMIT
- **Default**: 60000 (60 seconds)
- **Description**: Global timeout limit for all API requests
- **Usage**: `API_TIMEOUT_LIMIT=90000`

### API_MAX_RETRIES
- **Default**: 2
- **Description**: Maximum number of retry attempts for failed requests
- **Usage**: `API_MAX_RETRIES=3`

### API_RETRY_DELAY
- **Default**: 1000 (1 second)
- **Description**: Base delay between retry attempts (uses exponential backoff)
- **Usage**: `API_RETRY_DELAY=2000`

## Per-Endpoint Timeouts

### COOKIES_TIMEOUT
- **Default**: 15000 (15 seconds)
- **Description**: Timeout for cookies analysis
- **Usage**: `COOKIES_TIMEOUT=20000`

### SITEMAP_TIMEOUT
- **Default**: 10000 (10 seconds)
- **Description**: Timeout for sitemap analysis
- **Usage**: `SITEMAP_TIMEOUT=15000`

### RANK_TIMEOUT
- **Default**: 8000 (8 seconds)
- **Description**: Timeout for website ranking analysis
- **Usage**: `RANK_TIMEOUT=12000`

### PORTS_TIMEOUT
- **Default**: 12000 (12 seconds)
- **Description**: Timeout for port scanning
- **Usage**: `PORTS_TIMEOUT=20000`

### TECH_STACK_TIMEOUT
- **Default**: 20000 (20 seconds)
- **Description**: Timeout for technology stack detection
- **Usage**: `TECH_STACK_TIMEOUT=30000`

### FEATURES_TIMEOUT
- **Default**: 15000 (15 seconds)
- **Description**: Timeout for website features analysis
- **Usage**: `FEATURES_TIMEOUT=25000`

### WHOIS_TIMEOUT
- **Default**: 10000 (10 seconds)
- **Description**: Timeout for WHOIS lookup
- **Usage**: `WHOIS_TIMEOUT=15000`

### TRACE_ROUTE_TIMEOUT
- **Default**: 15000 (15 seconds)
- **Description**: Timeout for trace route analysis
- **Usage**: `TRACE_ROUTE_TIMEOUT=25000`

### THREATS_TIMEOUT
- **Default**: 12000 (12 seconds)
- **Description**: Timeout for security threats analysis
- **Usage**: `THREATS_TIMEOUT=20000`

### QUALITY_TIMEOUT
- **Default**: 30000 (30 seconds)
- **Description**: Timeout for quality/performance analysis
- **Usage**: `QUALITY_TIMEOUT=45000`

### SCREENSHOT_TIMEOUT
- **Default**: 25000 (25 seconds)
- **Description**: Timeout for screenshot capture
- **Usage**: `SCREENSHOT_TIMEOUT=35000`

## Specific Service Timeouts

### PUPPETEER_TIMEOUT
- **Default**: 10000 (10 seconds)
- **Description**: Timeout for Puppeteer page navigation
- **Usage**: `PUPPETEER_TIMEOUT=15000`

### AXIOS_TIMEOUT
- **Default**: 8000 (8 seconds)
- **Description**: Timeout for Axios HTTP requests
- **Usage**: `AXIOS_TIMEOUT=12000`

### SITEMAP_REQUEST_TIMEOUT
- **Default**: 8000 (8 seconds)
- **Description**: Timeout for sitemap HTTP requests
- **Usage**: `SITEMAP_REQUEST_TIMEOUT=12000`

### RANK_REQUEST_TIMEOUT
- **Default**: 8000 (8 seconds)
- **Description**: Timeout for ranking service requests
- **Usage**: `RANK_REQUEST_TIMEOUT=12000`

### PORT_SCAN_TIMEOUT
- **Default**: 10000 (10 seconds)
- **Description**: Timeout for port scanning operations
- **Usage**: `PORT_SCAN_TIMEOUT=15000`

### BUILTWITH_TIMEOUT
- **Default**: 12000 (12 seconds)
- **Description**: Timeout for BuiltWith API requests
- **Usage**: `BUILTWITH_TIMEOUT=20000`

### DNS_LOOKUP_TIMEOUT
- **Default**: 5000 (5 seconds)
- **Description**: Timeout for DNS lookup operations
- **Usage**: `DNS_LOOKUP_TIMEOUT=8000`

### HEADERS_TIMEOUT
- **Default**: 8000 (8 seconds)
- **Description**: Timeout for HTTP headers analysis
- **Usage**: `HEADERS_TIMEOUT=12000`

## Recommended Settings for Different Environments

### Development Environment
```bash
API_TIMEOUT_LIMIT=120000
API_MAX_RETRIES=3
API_RETRY_DELAY=2000
COOKIES_TIMEOUT=30000
TECH_STACK_TIMEOUT=45000
QUALITY_TIMEOUT=60000
```

### Production Environment (High Traffic)
```bash
API_TIMEOUT_LIMIT=60000
API_MAX_RETRIES=2
API_RETRY_DELAY=1000
COOKIES_TIMEOUT=15000
TECH_STACK_TIMEOUT=20000
QUALITY_TIMEOUT=30000
```

### Self-Hosted Environment (Generous Timeouts)
```bash
API_TIMEOUT_LIMIT=180000
API_MAX_RETRIES=3
API_RETRY_DELAY=3000
COOKIES_TIMEOUT=45000
TECH_STACK_TIMEOUT=60000
QUALITY_TIMEOUT=90000
SCREENSHOT_TIMEOUT=60000
```

## Troubleshooting

### Common Issues and Solutions

1. **Frequent Timeouts**: Increase the relevant timeout values
2. **External API Failures**: Check if API keys are configured correctly
3. **Network Issues**: Increase retry attempts and delay
4. **Resource Constraints**: Reduce concurrent operations or increase timeouts

### Monitoring

Monitor your logs for timeout patterns and adjust configurations accordingly. Look for:
- Specific endpoints that consistently timeout
- External services that are frequently unavailable
- Network-related errors that could benefit from retries

## Notes

- All timeout values are in milliseconds
- Exponential backoff is used for retries (delay × 2^attempt)
- Some external services may have their own rate limits
- Increasing timeouts will increase resource usage
- Consider your hosting platform's execution time limits
