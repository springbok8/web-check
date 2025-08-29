import axios from 'axios';
import middleware from './_common/middleware.js';

const certificateTransparencyHandler = async (urlString) => {
  try {
    // Extract domain from URL
    let domain = urlString;
    if (urlString.startsWith('http://') || urlString.startsWith('https://')) {
      domain = new URL(urlString).hostname;
    }

    // Query crt.sh API for certificate transparency logs
    const crtShUrl = `https://crt.sh/?q=${encodeURIComponent(domain)}&output=json`;
    
    const response = await axios.get(crtShUrl, {
      timeout: 30000, // 30 second timeout
      headers: {
        'User-Agent': 'Web-Check Certificate Transparency Scanner'
      }
    });

    if (!response.data || !Array.isArray(response.data)) {
      return {
        certificates: [],
        totalCertificates: 0,
        activeCertificates: 0,
        subdomains: [],
        certificateAuthorities: [],
        error: 'No certificate data found'
      };
    }

    const certificates = response.data;
    const now = new Date();
    
    // Process certificates to extract useful information
    const processedCerts = certificates.map(cert => ({
      id: cert.id,
      issuer: cert.issuer_name,
      commonName: cert.common_name,
      nameValue: cert.name_value,
      notBefore: cert.not_before,
      notAfter: cert.not_after,
      serialNumber: cert.serial_number,
      isActive: new Date(cert.not_after) > now && new Date(cert.not_before) <= now
    }));

    // Extract unique subdomains from certificate name values
    const subdomainSet = new Set();
    processedCerts.forEach(cert => {
      if (cert.nameValue) {
        // Split by newlines and commas to handle multiple domains in one cert
        const domains = cert.nameValue.split(/[\n,]/).map(d => d.trim());
        domains.forEach(d => {
          if (d && d.includes('.') && !d.startsWith('*')) {
            subdomainSet.add(d.toLowerCase());
          }
        });
      }
      if (cert.commonName && cert.commonName.includes('.') && !cert.commonName.startsWith('*')) {
        subdomainSet.add(cert.commonName.toLowerCase());
      }
    });

    // Extract unique certificate authorities
    const caSet = new Set();
    processedCerts.forEach(cert => {
      if (cert.issuer) {
        // Extract organization from issuer string
        const orgMatch = cert.issuer.match(/O=([^,]+)/);
        if (orgMatch) {
          caSet.add(orgMatch[1].trim());
        } else {
          caSet.add(cert.issuer);
        }
      }
    });

    // Count active certificates
    const activeCertificates = processedCerts.filter(cert => cert.isActive).length;

    // Sort certificates by date (newest first)
    const sortedCerts = processedCerts.sort((a, b) => 
      new Date(b.notBefore) - new Date(a.notBefore)
    );

    // Get recent certificates (last 10)
    const recentCertificates = sortedCerts.slice(0, 10);

    return {
      certificates: recentCertificates,
      totalCertificates: certificates.length,
      activeCertificates,
      subdomains: Array.from(subdomainSet).sort(),
      certificateAuthorities: Array.from(caSet).sort(),
      domain,
      lastUpdated: new Date().toISOString()
    };

  } catch (error) {
    // Handle specific error cases
    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error('Certificate Transparency service is currently unavailable. Please try again later.');
    }
    
    if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
      throw new Error('Certificate Transparency lookup timed out. The service may be experiencing high load.');
    }

    if (error.response && error.response.status === 404) {
      return {
        certificates: [],
        totalCertificates: 0,
        activeCertificates: 0,
        subdomains: [],
        certificateAuthorities: [],
        domain,
        error: 'No certificates found for this domain'
      };
    }

    throw new Error(`Certificate Transparency lookup failed: ${error.message}`);
  }
};

export const handler = middleware(certificateTransparencyHandler);
export default handler;
