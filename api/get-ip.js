import dns from 'dns';
import middleware from './_common/middleware.js';

const lookupAsync = (address, timeout = 10000) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`DNS lookup timed-out after ${timeout}ms`));
    }, timeout);

    dns.lookup(address, (err, ip, family) => {
      clearTimeout(timer);
      if (err) {
        reject(err);
      } else {
        resolve({ ip, family });
      }
    });
  });
};

const ipHandler = async (url) => {
  try {
    const address = url.replaceAll('https://', '').replaceAll('http://', '').split('/')[0];
    const result = await lookupAsync(address);
    
    if (!result.ip) {
      throw new Error('No IP address found for the given domain');
    }
    
    return result;
  } catch (error) {
    if (error.code === 'ENOTFOUND') {
      throw new Error(`Domain not found: ${error.hostname || 'Unknown domain'}`);
    }
    throw error;
  }
};


export const handler = middleware(ipHandler);
export default handler;
