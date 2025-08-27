import axios from 'axios';
import middleware from './_common/middleware.js';

const certificateTransparencyHandler = async (url) => {
  try {
    // Extract domain from URL
    let domain = url;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      domain = new URL(url).hostname;
    }

    // Query crt.sh API for certificate transparency data
    const crtShUrl = `https://crt.sh/?q=${encodeURIComponent(domain)}&output=json&exclude=expired`;
    
    const response = await axios.get(crtShUrl, {
      timeout: 30000,
      headers: {
        'User-Agent': 'Web-Check Certificate Transparency Scanner'
      }
    });

    if (!response.data || !Array.isArray(response.data)) {
      throw new Error('Invalid response from crt.sh API');
    }

    const certificates = response.data;
    
    // Process and analyze the certificate data
    const processedData = processCertificateData(certificates, domain);
    
    return processedData;
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      throw new Error('Certificate Transparency lookup timed out');
    }
    throw new Error(`Certificate Transparency lookup failed: ${error.message}`);
  }
};

const processCertificateData = (certificates, originalDomain) => {
  if (!certificates || certificates.length === 0) {
    return {
      totalCertificates: 0,
      activeCertificates: 0,
      subdomains: [],
      certificateAuthorities: [],
      earliestCertificate: null,
      latestCertificate: null,
      certificates: []
    };
  }

  const subdomainSet = new Set();
  const caSet = new Set();
  const processedCerts = [];
  
  let earliestDate = null;
  let latestDate = null;

  certificates.forEach(cert => {
    // Extract common name and subject alternative names
    const commonName = cert.common_name;
    const subjectAltNames = cert.name_value ? cert.name_value.split('\n') : [];
    
    // Collect all domain names from this certificate
    const allNames = [commonName, ...subjectAltNames].filter(Boolean);
    
    allNames.forEach(name => {
      // Clean up domain name (remove wildcards, etc.)
      const cleanName = name.replace(/^\*\./, '').toLowerCase().trim();
      
      // Only include subdomains of the original domain or the domain itself
      if (cleanName === originalDomain || cleanName.endsWith(`.${originalDomain}`)) {
        subdomainSet.add(cleanName);
      }
    });

    // Track certificate authorities
    if (cert.issuer_name) {
      caSet.add(cert.issuer_name);
    }

    // Track date ranges
    const entryTimestamp = new Date(cert.entry_timestamp);
    if (!earliestDate || entryTimestamp < earliestDate) {
      earliestDate = entryTimestamp;
    }
    if (!latestDate || entryTimestamp > latestDate) {
      latestDate = entryTimestamp;
    }

    // Process individual certificate
    processedCerts.push({
      id: cert.id,
      commonName: cert.common_name,
      issuer: cert.issuer_name,
      entryTimestamp: cert.entry_timestamp,
      notBefore: cert.not_before,
      notAfter: cert.not_after,
      subjectAltNames: subjectAltNames
    });
  });

  // Sort subdomains for better presentation
  const sortedSubdomains = Array.from(subdomainSet).sort((a, b) => {
    // Put the main domain first, then sort alphabetically
    if (a === originalDomain) return -1;
    if (b === originalDomain) return 1;
    return a.localeCompare(b);
  });

  // Count active certificates (not expired)
  const now = new Date();
  const activeCerts = processedCerts.filter(cert => {
    const notAfter = new Date(cert.notAfter);
    return notAfter > now;
  });

  return {
    totalCertificates: certificates.length,
    activeCertificates: activeCerts.length,
    subdomains: sortedSubdomains,
    certificateAuthorities: Array.from(caSet).sort(),
    earliestCertificate: earliestDate ? earliestDate.toISOString() : null,
    latestCertificate: latestDate ? latestDate.toISOString() : null,
    certificates: processedCerts.slice(0, 50) // Limit to first 50 for performance
  };
};

export const handler = middleware(certificateTransparencyHandler);
export default handler;
