import https from 'https';
import middleware from './_common/middleware.js';

const featuresHandler = async (url) => {
  const apiKey = process.env.BUILT_WITH_API_KEY;

  if (!url) {
    throw new Error('URL query parameter is required');
  }

  if (!apiKey) {
    return { skipped: 'BuiltWith API key not configured. Set BUILT_WITH_API_KEY environment variable to enable this feature.' };
  }

  const apiUrl = `https://api.builtwith.com/free1/api.json?KEY=${apiKey}&LOOKUP=${encodeURIComponent(url)}`;
  const requestTimeout = parseInt(process.env.BUILTWITH_TIMEOUT || '12000', 10);

  try {
    const response = await new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`BuiltWith API request timed out after ${requestTimeout}ms`));
      }, requestTimeout);

      const req = https.get(apiUrl, res => {
        clearTimeout(timeoutId);
        let data = '';

        res.on('data', chunk => {
          data += chunk;
        });

        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode <= 299) {
            resolve(data);
          } else if (res.statusCode === 429) {
            reject(new Error('BuiltWith API rate limit exceeded. Please try again later.'));
          } else {
            reject(new Error(`BuiltWith API request failed with status code: ${res.statusCode}`));
          }
        });
      });

      req.on('error', error => {
        clearTimeout(timeoutId);
        reject(error);
      });

      req.setTimeout(requestTimeout, () => {
        req.destroy();
        reject(new Error(`BuiltWith API request timed out after ${requestTimeout}ms`));
      });

      req.end();
    });

    return response;
  } catch (error) {
    if (error.message.includes('timeout') || error.message.includes('TIMEOUT')) {
      throw new Error(`BuiltWith API request timed out. The service may be temporarily unavailable.`);
    }
    throw new Error(`BuiltWith API error: ${error.message}`);
  }
};

export const handler = middleware(featuresHandler, 'features');
export default handler;
