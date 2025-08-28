import middleware from './_common/middleware.js';

const handler = async (url) => {
  try {
    const domain = url.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    
    // Query crt.sh API for certificate transparency logs
    const crtShUrl = `https://crt.sh/?q=%.${domain}&output=json`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    
    const response = await fetch(crtShUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'web-check-certificate-transparency'
      },
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (!Array.isArray(data)) {
      return { certificates: [], subdomains: [], totalCertificates: 0, activeCertificates: 0 };
    }

    // Process certificates and extract subdomains
    const certificates = data.map(cert => ({
      id: cert.id,
      logged_at: cert.logged_at,
      not_before: cert.not_before,
      not_after: cert.not_after,
      common_name: cert.common_name,
      matching_identities: cert.matching_identities,
      issuer_name: cert.issuer_name,
      issuer_ca_id: cert.issuer_ca_id,
      name_value: cert.name_value
    }));

    // Extract unique subdomains
    const subdomainSet = new Set();
    certificates.forEach(cert => {
      if (cert.name_value) {
        const names = cert.name_value.split('\n');
        names.forEach(name => {
          const cleanName = name.trim().toLowerCase();
          if (cleanName && cleanName.includes(domain)) {
            subdomainSet.add(cleanName);
          }
        });
      }
      if (cert.common_name && cert.common_name.includes(domain)) {
        subdomainSet.add(cert.common_name.toLowerCase());
      }
    });

    const subdomains = Array.from(subdomainSet).sort();

    // Count active certificates (not expired)
    const now = new Date();
    const activeCertificates = certificates.filter(cert => {
      const notAfter = new Date(cert.not_after);
      return notAfter > now;
    }).length;

    return {
      certificates: certificates.slice(0, 50), // Limit to first 50 for performance
      subdomains,
      totalCertificates: certificates.length,
      activeCertificates,
      domain,
      queriedAt: new Date().toISOString()
    };

  } catch (error) {
    if (error.name === 'AbortError') {
      // Return empty but valid data structure instead of throwing error
      return {
        certificates: [],
        subdomains: [],
        totalCertificates: 0,
        activeCertificates: 0,
        domain,
        error: 'Certificate Transparency lookup timed out. The crt.sh service may be experiencing high load.',
        queriedAt: new Date().toISOString()
      };
    }
    
    // Return empty but valid data structure for any other errors too
    return {
      certificates: [],
      subdomains: [],
      totalCertificates: 0,
      activeCertificates: 0,
      domain,
      error: `Certificate Transparency lookup failed: ${error.message}`,
      queriedAt: new Date().toISOString()
    };
  }
};

export default middleware(handler);
export { handler };
