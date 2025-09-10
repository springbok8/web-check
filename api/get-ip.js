import dns from 'dns';
import middleware from './_common/middleware.js';

const lookupAsync = (address) => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('DNS lookup timed out'));
    }, 10000); // 10 second timeout
    
    dns.lookup(address, (err, ip, family) => {
      clearTimeout(timeout);
      if (err) {
        reject(err);
      } else {
        resolve({ ip, family });
      }
    });
  });
};

const ipHandler = async (url) => {
  const address = url.replaceAll('https://', '').replaceAll('http://', '');
  return await lookupAsync(address);
};


export const handler = middleware(ipHandler);
export default handler;
