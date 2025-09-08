import axios from 'axios';
import xml2js from 'xml2js';
import middleware from './_common/middleware.js';

const sitemapHandler = async (url) => {
  let sitemapUrl = `${url}/sitemap.xml`;

  // Use configurable timeout with reasonable default
  const requestTimeout = parseInt(process.env.SITEMAP_REQUEST_TIMEOUT || '8000', 10);

  try {
    // Try to fetch sitemap directly
    let sitemapRes;
    try {
      sitemapRes = await axios.get(sitemapUrl, { timeout: requestTimeout });
    } catch (error) {
      if (error.response && error.response.status === 404) {
        // If sitemap not found, try to fetch it from robots.txt
        try {
          const robotsRes = await axios.get(`${url}/robots.txt`, { timeout: requestTimeout });
          const robotsTxt = robotsRes.data.split('\n');

          let foundSitemapUrl = null;
          for (let line of robotsTxt) {
            if (line.toLowerCase().startsWith('sitemap:')) {
              foundSitemapUrl = line.split(' ')[1]?.trim();
              if (foundSitemapUrl) {
                sitemapUrl = foundSitemapUrl;
                break;
              }
            }
          }

          if (!foundSitemapUrl) {
            return { skipped: 'No sitemap found in robots.txt or at default location' };
          }

          sitemapRes = await axios.get(sitemapUrl, { timeout: requestTimeout });
        } catch (robotsError) {
          return { skipped: 'No sitemap found and robots.txt is not accessible' };
        }
      } else if (error.code === 'ECONNABORTED') {
        return { error: `Request timed-out after ${requestTimeout}ms. The target server may be slow to respond.` };
      } else {
        throw error; // If other error, throw it
      }
    }

    const parser = new xml2js.Parser();
    const sitemap = await parser.parseStringPromise(sitemapRes.data);

    return sitemap;
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      return { error: `Request timed-out after ${requestTimeout}ms. The target server may be slow to respond.` };
    } else {
      return { error: `Failed to parse sitemap: ${error.message}` };
    }
  }
};

export const handler = middleware(sitemapHandler, 'sitemap');
export default handler;

