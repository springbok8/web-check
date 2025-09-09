import dns from 'dns';
import middleware from './_common/middleware.js';

const lookupAsync = (address) => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('DNS lookup timed out after 10 seconds'));
    }, 10000);

    dns.lookup(address, (err, ip, family) => {
      clearTimeout(timeout);
      if (err) {
        reject(new Error(`DNS lookup failed: ${err.message}`));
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
    throw new Error(`Failed to resolve IP for ${url}: ${error.message}`);
  }
};


export const handler = middleware(ipHandler);
export default handler;
