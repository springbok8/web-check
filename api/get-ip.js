import dns from 'dns';
import middleware from './_common/middleware.js';

const lookupAsync = (address) => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error(`DNS lookup timed out after ${parseInt(process.env.DNS_LOOKUP_TIMEOUT || '5000', 10)}ms`));
    }, parseInt(process.env.DNS_LOOKUP_TIMEOUT || '5000', 10));

    dns.lookup(address, (err, ip, family) => {
      clearTimeout(timeout);
      if (err) {
        if (err.code === 'ENOTFOUND') {
          reject(new Error(`Domain not found: ${address}. Please check the URL is correct.`));
        } else if (err.code === 'ENODATA') {
          reject(new Error(`No IP address found for domain: ${address}`));
        } else {
          reject(new Error(`DNS lookup failed: ${err.message}`));
        }
      } else {
        resolve({ ip, family });
      }
    });
  });
};

const ipHandler = async (url) => {
  try {
    const address = url.replaceAll('https://', '').replaceAll('http://', '').split('/')[0];
    return await lookupAsync(address);
  } catch (error) {
    throw new Error(`IP lookup failed: ${error.message}`);
  }
};


export const handler = middleware(ipHandler, 'get-ip');
export default handler;
