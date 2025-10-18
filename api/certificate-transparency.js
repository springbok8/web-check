import axios from 'axios';
import middleware from './_common/middleware.js';

const certificateTransparencyHandler = async (url) => {
  let hostname = url;

  // Handle URLs by extracting hostname
  if (hostname.startsWith('http://') || hostname.startsWith('https://')) {
    hostname = new URL(hostname).hostname;
  }

  try {
    const response = await axios.get(`https://crt.sh/?q=${hostname}&exclude=expired&output=json`);
    const json = response.data;

    const domains = new Set();
    json.forEach(cert => {
      if (cert.common_name) {
        domains.add(cert.common_name);
      }
      if (cert.name_value) {
        cert.name_value.split('\n').forEach(name => {
          if (name) domains.add(name)
        });
      }
    });

    return Array.from(domains).filter(domain => domain.includes(hostname));
  } catch (error) {
    // If crt.sh fails, we'll just return an empty array
    // It's not critical, so don't want to fail the whole web-check
    console.error(error.message);
    return [];
  }
};

export const handler = middleware(certificateTransparencyHandler);
export default handler;
