# Certificate Transparency Feature

## Overview

The Certificate Transparency (CT) feature has been added to Web-Check to provide comprehensive certificate analysis and subdomain discovery capabilities. This feature queries the crt.sh database to retrieve all certificates associated with a domain from Certificate Transparency logs.

## What is Certificate Transparency?

Certificate Transparency is a framework for monitoring and auditing SSL/TLS certificates. It provides an open, public log of all certificates issued by Certificate Authorities, making it possible to:

- Detect mis-issued certificates
- Discover subdomains that might not be publicly listed elsewhere
- Track certificate issuance patterns over time
- Verify that only legitimate certificates have been issued for domains

## Features

### Data Retrieved
- **Total Certificates**: Count of all certificates found in CT logs
- **Active Certificates**: Count of certificates that are currently valid (not expired)
- **Discovered Subdomains**: List of all subdomains found in certificate records
- **Certificate Authorities**: List of all CAs that have issued certificates for the domain
- **Certificate Timeline**: Earliest and latest certificate issuance dates
- **Certificate Details**: Individual certificate information including:
  - Common Name
  - Issuer
  - Validity period
  - Subject Alternative Names (SANs)

### Use Cases

#### For Security Researchers
- **OSINT Investigations**: Discover hidden subdomains and services
- **Infrastructure Mapping**: Understand the scope of an organization's web presence
- **Certificate Monitoring**: Track certificate issuance patterns
- **Threat Intelligence**: Identify potentially suspicious certificate activity

#### For Domain Owners
- **Security Auditing**: Verify that only legitimate certificates have been issued
- **Asset Discovery**: Find forgotten or unknown subdomains
- **Certificate Management**: Track certificate renewals and expirations
- **Compliance**: Monitor certificate transparency compliance

## API Endpoint

### Request
```
GET /api/certificate-transparency?url=<domain>
```

### Parameters
- `url` (required): The domain to analyze (can include protocol, will be extracted)

### Response Format
```json
{
  "totalCertificates": 8,
  "activeCertificates": 6,
  "subdomains": [
    "example.com",
    "www.example.com",
    "api.example.com"
  ],
  "certificateAuthorities": [
    "Let's Encrypt Authority X3",
    "DigiCert Global G2 TLS RSA SHA256 2020 CA1"
  ],
  "earliestCertificate": "2020-01-15T00:00:00.000Z",
  "latestCertificate": "2025-02-07T19:16:30.374Z",
  "certificates": [
    {
      "id": 16593729128,
      "commonName": "*.example.com",
      "issuer": "Let's Encrypt Authority X3",
      "entryTimestamp": "2025-02-07T19:16:30.374",
      "notBefore": "2025-02-07T00:00:00",
      "notAfter": "2026-03-10T23:59:59",
      "subjectAltNames": ["*.example.com", "example.com"]
    }
  ]
}
```

## Frontend Component

The Certificate Transparency data is displayed in a comprehensive card that includes:

1. **Summary Statistics**: Overview of certificate counts and discovery metrics
2. **Subdomain List**: Scrollable list of all discovered subdomains
3. **Certificate Authorities**: List of all CAs that have issued certificates
4. **Recent Certificates**: Detailed view of the most recent certificates with full metadata

## Implementation Details

### Backend (`api/certificate-transparency.js`)
- Uses the crt.sh API for certificate transparency data
- Implements proper error handling and timeouts
- Processes and filters certificate data for relevance
- Follows the established middleware pattern for consistency

### Frontend (`src/web-check-live/components/Results/CertificateTransparency.tsx`)
- React component with TypeScript support
- Responsive design with scrollable sections for large datasets
- Consistent styling with the rest of the application
- Proper error handling for missing or invalid data

### Integration
- Added to the main Results component
- Included in the progress tracking system
- Added to AWS webpack configuration for deployment
- Documented in the application's help system

## Testing

The feature includes comprehensive tests covering:
- Valid domain certificate retrieval
- Invalid domain handling
- Missing parameter error handling
- URL protocol handling

Run tests with:
```bash
npm test tests/certificate-transparency.test.js
```

## Security Considerations

- All external API calls include proper timeout handling
- Input validation ensures only valid domains are processed
- No sensitive information is logged or exposed
- Rate limiting is handled by the existing middleware

## Data Source

This feature uses the [crt.sh](https://crt.sh/) service, which provides free access to Certificate Transparency logs. The service aggregates data from multiple CT logs maintained by various organizations including Google, Cloudflare, and DigiCert.

## Limitations

- Data is limited to certificates that have been logged in Certificate Transparency logs
- Some older certificates may not be included if they were issued before CT became mandatory
- The crt.sh API may have rate limits for excessive usage
- Certificate data is only as current as the CT log updates

## Future Enhancements

Potential improvements for this feature could include:
- Integration with multiple CT log sources
- Certificate validation and security analysis
- Historical certificate tracking and changes
- Export functionality for discovered subdomains
- Integration with other OSINT tools and databases
