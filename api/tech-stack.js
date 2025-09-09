import Wappalyzer from 'wappalyzer';
import middleware from './_common/middleware.js';

const techStackHandler = async (url) => {
  const options = {
    maxWait: 30000,
    maxDepth: 3,
    maxUrls: 10,
    maxDuration: 60000,
  };

  const wappalyzer = new Wappalyzer(options);

  try {
    await Promise.race([
      wappalyzer.init(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Wappalyzer initialization timed out')), 10000))
    ]);

    const headers = {};
    const storage = {
      local: {},
      session: {},
    };

    const site = await Promise.race([
      wappalyzer.open(url, headers, storage),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Site opening timed out')), 15000))
    ]);

    const results = await Promise.race([
      site.analyze(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Analysis timed out')), 30000))
    ]);

    if (!results.technologies || results.technologies.length === 0) {
      return { technologies: [], message: 'No technologies detected for this site' };
    }
    return results;
  } catch (error) {
    if (error.message.includes('timed out') || error.message.includes('timeout')) {
      throw new Error(`Tech stack analysis timed out: ${error.message}`);
    }
    throw new Error(`Tech stack analysis failed: ${error.message}`);
  } finally {
    try {
      await wappalyzer.destroy();
    } catch (destroyError) {
      // Ignore destroy errors to prevent masking the original error
    }
  }
};

export const handler = middleware(techStackHandler);
export default handler;
