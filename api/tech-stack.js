import Wappalyzer from 'wappalyzer';
import middleware from './_common/middleware.js';

const techStackHandler = async (url) => {
  const options = {};

  const wappalyzer = new Wappalyzer(options);

  try {
    await wappalyzer.init();
    const headers = {};
    const storage = {
      local: {},
      session: {},
    };
    const site = await wappalyzer.open(url, headers, storage);
    const results = await site.analyze();

    if (!results.technologies || results.technologies.length === 0) {
      return { skipped: 'Unable to detect any technologies for this website' };
    }
    return results;
  } catch (error) {
    if (error.message.includes('timeout') || error.message.includes('TIMEOUT')) {
      throw new Error(`Technology detection timed out. The target website may be slow to respond or blocking automated requests.`);
    }
    throw new Error(`Technology detection failed: ${error.message}`);
  } finally {
    await wappalyzer.destroy();
  }
};

export const handler = middleware(techStackHandler, 'tech-stack');
export default handler;
