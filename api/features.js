import https from 'https';
import middleware from './_common/middleware.js';

const featuresHandler = async (url) => {
  const apiKey = process.env.BUILT_WITH_API_KEY;

  if (!url) {
    throw new Error('URL query parameter is required');
  }

  if (!apiKey) {
    throw new Error('Missing BuiltWith API key in environment variables');
  }

  const apiUrl = `https://api.builtwith.com/free1/api.json?KEY=${apiKey}&LOOKUP=${encodeURIComponent(url)}`;

  try {
    const response = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('BuiltWith API request timed out after 15 seconds'));
      }, 15000);

      const req = https.get(apiUrl, { timeout: 15000 }, res => {
        let data = '';

        res.on('data', chunk => {
          data += chunk;
        });

        res.on('end', () => {
          clearTimeout(timeout);
          if (res.statusCode >= 200 && res.statusCode <= 299) {
            resolve(data);
          } else {
            reject(new Error(`BuiltWith API request failed with status code: ${res.statusCode}`));
          }
        });
      });

      req.on('error', error => {
        clearTimeout(timeout);
        reject(new Error(`BuiltWith API request failed: ${error.message}`));
      });

      req.on('timeout', () => {
        clearTimeout(timeout);
        req.destroy();
        reject(new Error('BuiltWith API request timed out'));
      });

      req.end();
    });

    return response;
  } catch (error) {
    throw new Error(`Error making request: ${error.message}`);
  }
};

export const handler = middleware(featuresHandler);
export default handler;
