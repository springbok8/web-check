import middleware from './_common/middleware.js';

const certificateTransparencyHandler = async (urlString) => {
  try {
    const parsedUrl = new URL(urlString);
    const domain = parsedUrl.hostname;
    
    // Query crt.sh API for certificate transparency logs
    const crtshUrl = `https://crt.sh/?q=%.${domain}&output=json`;
    
    const response = await fetch(crtshUrl, {
      headers: {
        'User-Agent': 'Web-Check Certificate Transparency Scanner'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch CT logs: ${response.status} ${response.statusText}`);
    }

    const rawData = await response.text();
    
    // Handle empty response
    if (!rawData.trim()) {
      return {
        domain,
        certificates: [],
        totalCertificates: 0,
        subdomains: [],
        uniqueSubdomains: 0,
        message: 'No certificates found in Certificate Transparency logs'
      };
    }

    let certificates;
    try {
      certificates = JSON.parse(rawData);
    } catch (parseError) {
      throw new Error('Invalid JSON response from crt.sh API');
    }

    if (!Array.isArray(certificates)) {
      throw new Error('Unexpected response format from crt.sh API');
    }

    // Process certificates to extract unique subdomains and relevant information
    const subdomainSet = new Set();
    const processedCertificates = [];

    certificates.forEach(cert => {
      // Extract subdomains from name_value field
      if (cert.name_value) {
        const names = cert.name_value.split('\n').map(name => name.trim()).filter(name => name);
        names.forEach(name => {
          // Remove wildcard prefix and add to subdomain set
          const cleanName = name.replace(/^\*\./, '');
          if (cleanName.includes(domain)) {
            subdomainSet.add(cleanName);
          }
        });
      }

      // Process certificate data
      processedCertificates.push({
        id: cert.id,
        logged_at: cert.logged_at,
        not_before: cert.not_before,
        not_after: cert.not_after,
        name_value: cert.name_value,
        issuer_ca_id: cert.issuer_ca_id,
        issuer_name: cert.issuer_name,
        common_name: cert.common_name,
        matching_identities: cert.matching_identities,
        serial_number: cert.serial_number
      });
    });

    // Convert set to sorted array
    const uniqueSubdomains = Array.from(subdomainSet).sort();

    // Filter for current certificates (exclude expired if requested)
    const currentDate = new Date();
    const activeCertificates = processedCertificates.filter(cert => {
      if (!cert.not_after) return true;
      return new Date(cert.not_after) > currentDate;
    });

    return {
      domain,
      certificates: processedCertificates,
      activeCertificates: activeCertificates.length,
      totalCertificates: processedCertificates.length,
      subdomains: uniqueSubdomains,
      uniqueSubdomains: uniqueSubdomains.length,
      lastUpdated: new Date().toISOString(),
      source: 'crt.sh Certificate Transparency Logs'
    };

  } catch (error) {
    throw new Error(`Certificate Transparency lookup failed: ${error.message}`);
  }
};

export const handler = middleware(certificateTransparencyHandler);
export default handler;
