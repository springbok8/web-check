import https from 'https';
import middleware from './_common/middleware.js';

const featuresHandler = async (url) => {
  const apiKey = process.env.BUILT_WITH_API_KEY;

  if (!url) {
    throw new Error('URL query parameter is required');
  }

  if (!apiKey) {
    return { 
      skipped: 'BuiltWith API key not configured. This feature requires a BuiltWith API key to be set in the BUILT_WITH_API_KEY environment variable.' 
    };
  }

  const apiUrl = `https://api.builtwith.com/free1/api.json?KEY=${apiKey}&LOOKUP=${encodeURIComponent(url)}`;

  try {
    const response = await new Promise((resolve, reject) => {
      const timeout = 30000; // 30 second timeout
      
      const req = https.get(apiUrl, res => {
        let data = '';

        res.on('data', chunk => {
          data += chunk;
        });

        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode <= 299) {
            try {
              const parsed = JSON.parse(data);
              resolve(parsed);
            } catch (parseError) {
              resolve(data);
            }
          } else if (res.statusCode === 404) {
            resolve({ skipped: 'No technology data found for this URL' });
          } else if (res.statusCode === 429) {
            reject(new Error('API rate limit exceeded. Please try again later.'));
          } else {
            reject(new Error(`BuiltWith API returned status code: ${res.statusCode}`));
          }
        });
      });

      req.setTimeout(timeout, () => {
        req.destroy();
        reject(new Error(`Request timeout after ${timeout}ms`));
      });

      req.on('error', error => {
        if (error.code === 'ENOTFOUND') {
          reject(new Error('Unable to reach BuiltWith API. Please check your internet connection.'));
        } else if (error.code === 'ECONNREFUSED') {
          reject(new Error('Connection to BuiltWith API was refused.'));
        } else {
          reject(error);
        }
      });

      req.end();
    });

    return response;
  } catch (error) {
    if (error.message.includes('timeout') || error.message.includes('ETIMEDOUT')) {
      throw new Error('BuiltWith API request timed out. The service may be temporarily unavailable.');
    }
    throw new Error(`BuiltWith API error: ${error.message}`);
  }
};

export const handler = middleware(featuresHandler);
export default handler;
