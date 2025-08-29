import axios from 'axios';
import middleware from './_common/middleware.js';

const certificateTransparencyHandler = async (url) => {
  try {
    const parsedUrl = new URL(url);
    const domain = parsedUrl.hostname;
    
    // Query crt.sh API for certificate transparency logs
    const crtshUrl = `https://crt.sh/?q=%25.${domain}&output=json`;
    
    const response = await axios.get(crtshUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Web-Check (https://github.com/lissy93/web-check)'
      }
    });

    if (!Array.isArray(response.data)) {
      throw new Error('Invalid response format from crt.sh');
    }

    // Process and deduplicate the certificates
    const certificates = response.data;
    const uniqueSubdomains = new Set();
    const processedCerts = [];

    certificates.forEach(cert => {
      if (cert.name_value) {
        // Parse common names and Subject Alternative Names
        const names = cert.name_value.split('\n').map(name => name.trim());
        
        names.forEach(name => {
          // Clean up the domain name
          const cleanName = name.replace(/^\*\./, '').toLowerCase();
          if (cleanName.endsWith(`.${domain}`) || cleanName === domain) {
            uniqueSubdomains.add(cleanName);
          }
        });

        // Store processed certificate info
        processedCerts.push({
          id: cert.id,
          commonName: cert.common_name,
          issuerName: cert.issuer_name,
          notBefore: cert.not_before,
          notAfter: cert.not_after,
          names: names.filter(name => {
            const cleanName = name.replace(/^\*\./, '').toLowerCase();
            return cleanName.endsWith(`.${domain}`) || cleanName === domain;
          })
        });
      }
    });

    // Sort subdomains alphabetically
    const subdomains = Array.from(uniqueSubdomains).sort();

    return {
      domain,
      totalCertificates: certificates.length,
      subdomains,
      subdomainCount: subdomains.length,
      certificates: processedCerts.slice(0, 50), // Limit to first 50 certs to avoid huge responses
      lastUpdated: new Date().toISOString()
    };

  } catch (error) {
    if (error.code === 'ENOTFOUND') {
      throw new Error('Unable to connect to Certificate Transparency service');
    } else if (error.response?.status === 429) {
      throw new Error('Rate limited by Certificate Transparency service. Please try again later.');
    } else {
      throw new Error(`Certificate Transparency lookup failed: ${error.message}`);
    }
  }
};

export const handler = middleware(certificateTransparencyHandler);
export default handler;
