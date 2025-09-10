import Wappalyzer from 'wappalyzer';
import middleware from './_common/middleware.js';

const techStackHandler = async (url) => {
  const options = {
    batchSize: 5,
    delay: 500,
    maxDepth: 3,
    maxUrls: 10,
    maxWait: 5000,
    recursive: false,
    probe: true,
    userAgent: 'Wappalyzer',
    htmlMaxCols: 2000,
    htmlMaxRows: 2000,
  };

  let wappalyzer;

  try {
    wappalyzer = new Wappalyzer(options);
    await wappalyzer.init();
    
    const headers = {};
    const storage = {
      local: {},
      session: {},
    };
    
    const site = await wappalyzer.open(url, headers, storage);
    const results = await site.analyze();

    if (!results.technologies || results.technologies.length === 0) {
      return { skipped: 'No technologies detected for this site' };
    }
    
    return results;
  } catch (error) {
    if (error.message.includes('net::ERR_NAME_NOT_RESOLVED') || 
        error.message.includes('net::ERR_INTERNET_DISCONNECTED') ||
        error.message.includes('ENOTFOUND')) {
      throw new Error(`Unable to resolve domain: ${url}`);
    }
    if (error.message.includes('net::ERR_CONNECTION_TIMED_OUT') ||
        error.message.includes('ETIMEDOUT')) {
      throw new Error(`Connection timeout when analyzing: ${url}`);
    }
    if (error.message.includes('net::ERR_CONNECTION_REFUSED') ||
        error.message.includes('ECONNREFUSED')) {
      throw new Error(`Connection refused by: ${url}`);
    }
    
    throw new Error(`Analysis failed: ${error.message}`);
  } finally {
    if (wappalyzer) {
      try {
        await wappalyzer.destroy();
      } catch (destroyError) {
        // Ignore destroy errors
        console.warn('Error destroying Wappalyzer:', destroyError.message);
      }
    }
  }
};

export const handler = middleware(techStackHandler);
export default handler;
