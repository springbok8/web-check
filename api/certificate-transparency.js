import middleware from './_common/middleware.js';

const certificateTransparencyHandler = async (domain) => {
  try {
    // Clean up the domain - remove protocol and path if present
    const cleanDomain = domain.replace(/^https?:\/\//, '').split('/')[0].split(':')[0];
    
    // Query crt.sh API for certificate transparency logs
    const crtShUrl = `https://crt.sh/?q=${encodeURIComponent(cleanDomain)}&output=json&exclude=expired`;
    
    const response = await fetch(crtShUrl, {
      headers: {
        'User-Agent': 'WebCheck-Certificate-Transparency/1.0'
      },
      timeout: 10000
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const certificates = await response.json();
    
    if (!certificates || !Array.isArray(certificates)) {
      return {
        totalCertificates: 0,
        activeCertificates: 0,
        discoveredSubdomains: [],
        certificateAuthorities: [],
        certificates: []
      };
    }

    // Process certificate data
    const subdomains = new Set();
    const certificateAuthorities = new Set();
    const processedCerts = [];

    certificates.forEach(cert => {
      // Extract subdomains from name_value field
      if (cert.name_value) {
        const domains = cert.name_value.split('\n').map(d => d.trim());
        domains.forEach(d => {
          if (d && !d.startsWith('*')) {
            subdomains.add(d);
          }
        });
      }

      // Extract certificate authority
      if (cert.issuer_name) {
        // Extract organization from issuer name (typically after O=)
        const orgMatch = cert.issuer_name.match(/O=([^,]+)/);
        if (orgMatch) {
          certificateAuthorities.add(orgMatch[1]);
        }
      }

      // Store processed certificate info
      processedCerts.push({
        id: cert.id,
        logged_at: cert.logged_at,
        not_before: cert.not_before,
        not_after: cert.not_after,
        name_value: cert.name_value,
        issuer_name: cert.issuer_name,
        serial_number: cert.serial_number
      });
    });

    // Sort subdomains and filter to only include those related to the queried domain
    const filteredSubdomains = Array.from(subdomains)
      .filter(subdomain => subdomain.endsWith(cleanDomain) || subdomain === cleanDomain)
      .sort();

    return {
      totalCertificates: certificates.length,
      activeCertificates: certificates.length, // Since we're using exclude=expired
      discoveredSubdomains: filteredSubdomains,
      certificateAuthorities: Array.from(certificateAuthorities).sort(),
      certificates: processedCerts.slice(0, 20), // Limit to first 20 for display
      queryDomain: cleanDomain,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    throw new Error(`Certificate Transparency lookup failed: ${error.message}`);
  }
};

export const handler = middleware(certificateTransparencyHandler);
export default handler;