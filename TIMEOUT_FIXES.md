# Web-Check Timeout and Reliability Fixes

This document describes the fixes implemented to resolve the issue where some analysis sections consistently fail or timeout (GitHub Issue #251).

## Problem Summary

Users reported that several analysis modules frequently failed or timed out:
- `get-ip`, `tech-stack`, `features`, and `site-map` frequently resulted in errors or timeouts
- `location`, `hosts`, `server-info`, `ports` often timed out
- Some modules like `cookies`, `rank`, and `headers` were skipped

## Root Causes Identified

1. **Hard-coded short timeouts** - Many APIs had timeouts as low as 3-5 seconds
2. **Missing timeout handling** - Some APIs didn't handle timeouts gracefully
3. **External API dependencies** - Reliance on external services without proper fallbacks
4. **No retry mechanisms** - Failed requests weren't retried for transient issues
5. **Inconsistent error handling** - Different endpoints handled errors differently

## Fixes Implemented

### 1. Improved Middleware Timeout Handling

**File**: `api/_common/middleware.js`

- Added per-endpoint timeout configuration
- Improved timeout error messages with context
- Added endpoint-specific timeout support

**Key Changes**:
```javascript
// Per-endpoint timeout configurations
const ENDPOINT_TIMEOUTS = {
  'cookies': process.env.COOKIES_TIMEOUT || 15000,
  'sitemap': process.env.SITEMAP_TIMEOUT || 10000,
  'rank': process.env.RANK_TIMEOUT || 8000,
  // ... more endpoints
};
```

### 2. Retry Mechanism Implementation

**File**: `api/_common/middleware.js`

- Added automatic retry for network-related failures
- Implemented exponential backoff strategy
- Configurable retry attempts and delays

**Key Features**:
- Retries on network errors (ECONNRESET, ENOTFOUND, etc.)
- Retries on 5xx server errors
- Exponential backoff (delay × 2^attempt)
- Configurable via environment variables

### 3. Fixed Individual API Endpoints

#### Cookies API (`api/cookies.js`)
- Increased Puppeteer timeout from 3s to 10s (configurable)
- Added proper timeout handling for Axios requests
- Better error messages for timeout scenarios

#### Sitemap API (`api/sitemap.js`)
- Increased timeout from 5s to 8s (configurable)
- Improved robots.txt fallback logic
- Better error handling for timeout cases

#### Rank API (`api/rank.js`)
- Fixed axios configuration for timeout
- Added proper timeout error handling
- Improved error messages

#### Ports API (`api/ports.js`)
- Increased scan timeout from 9s to 10s (configurable)
- Better timeout error messages
- Maintained existing port scanning logic

#### Tech Stack API (`api/tech-stack.js`)
- Added timeout-specific error handling
- Changed hard errors to skipped results when appropriate
- Better error messages

#### Features API (`api/features.js`)
- Added configurable timeout (12s default)
- Proper handling of BuiltWith API rate limits
- Graceful fallback when API key is missing

#### Get IP API (`api/get-ip.js`)
- Added DNS lookup timeout (5s default)
- Better error messages for DNS failures
- Improved domain parsing

#### Headers API (`api/headers.js`)
- Added configurable timeout (8s default)
- Better timeout error handling
- Added redirect limits

#### WHOIS API (`api/whois.js`)
- Added timeout for Internic connections
- Improved fallback API handling
- Better error aggregation when both sources fail

### 4. Configuration System

**Files**: `TIMEOUT_CONFIG.md`, `.env.example`

- Comprehensive documentation of all timeout settings
- Environment variable configuration for all timeouts
- Recommended settings for different environments
- Troubleshooting guide

## Environment Variables Added

### Global Configuration
- `API_TIMEOUT_LIMIT` - Global timeout (default: 60000ms)
- `API_MAX_RETRIES` - Max retry attempts (default: 2)
- `API_RETRY_DELAY` - Base retry delay (default: 1000ms)

### Per-Endpoint Timeouts
- `COOKIES_TIMEOUT` - Cookies analysis (default: 15000ms)
- `SITEMAP_TIMEOUT` - Sitemap analysis (default: 10000ms)
- `RANK_TIMEOUT` - Ranking analysis (default: 8000ms)
- `PORTS_TIMEOUT` - Port scanning (default: 12000ms)
- `TECH_STACK_TIMEOUT` - Tech stack detection (default: 20000ms)
- `FEATURES_TIMEOUT` - Features analysis (default: 15000ms)
- `WHOIS_TIMEOUT` - WHOIS lookup (default: 10000ms)
- And many more...

### Service-Specific Timeouts
- `PUPPETEER_TIMEOUT` - Puppeteer navigation (default: 10000ms)
- `AXIOS_TIMEOUT` - HTTP requests (default: 8000ms)
- `DNS_LOOKUP_TIMEOUT` - DNS operations (default: 5000ms)
- And more...

## Benefits

1. **Reduced Timeouts**: Configurable timeouts prevent premature failures
2. **Better Reliability**: Retry mechanism handles transient network issues
3. **Improved User Experience**: Better error messages explain what went wrong
4. **Flexibility**: Environment variables allow customization per deployment
5. **Graceful Degradation**: APIs fail gracefully with helpful messages
6. **External API Resilience**: Better handling of external service failures

## Recommended Settings

### For Self-Hosted Instances
```bash
API_TIMEOUT_LIMIT=180000
API_MAX_RETRIES=3
COOKIES_TIMEOUT=45000
TECH_STACK_TIMEOUT=60000
QUALITY_TIMEOUT=90000
```

### For Production/Public Instances
```bash
API_TIMEOUT_LIMIT=60000
API_MAX_RETRIES=2
COOKIES_TIMEOUT=15000
TECH_STACK_TIMEOUT=20000
QUALITY_TIMEOUT=30000
```

## Testing

To test the fixes:

1. Set up environment variables in `.env` file
2. Test with various websites that previously failed
3. Monitor logs for timeout patterns
4. Adjust timeouts based on your infrastructure

## Monitoring

Watch for these patterns in logs:
- Specific endpoints that still timeout frequently
- External services that are often unavailable
- Network errors that could benefit from more retries

## Future Improvements

1. Add circuit breaker pattern for consistently failing external APIs
2. Implement caching for expensive operations
3. Add health checks for external dependencies
4. Consider implementing request queuing for rate-limited APIs

## Migration Guide

1. Copy `.env.example` to `.env`
2. Configure timeout values based on your needs
3. Test with problematic URLs
4. Monitor and adjust as needed

The fixes are backward compatible - existing deployments will use the new default values without requiring configuration changes.
