import Wappalyzer from 'wappalyzer';
import middleware from './_common/middleware.js';

const techStackHandler = async (url) => {
  const options = {};

  const wappalyzer = new Wappalyzer(options);

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Wappalyzer analysis timed out')), 30000);
    });

    await wappalyzer.init();
    const headers = {};
    const storage = {
      local: {},
      session: {},
    };
    
    const site = await Promise.race([
      wappalyzer.open(url, headers, storage),
      timeoutPromise
    ]);
    
    const results = await Promise.race([
      site.analyze(),
      timeoutPromise
    ]);

    if (!results.technologies || results.technologies.length === 0) {
      throw new Error('Unable to find any technologies for site');
    }
    return results;
  } catch (error) {
    throw new Error(error.message);
  } finally {
    await wappalyzer.destroy();
  }
};

export const handler = middleware(techStackHandler);
export default handler;
