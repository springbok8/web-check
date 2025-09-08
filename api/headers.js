import axios from 'axios';
import middleware from './_common/middleware.js';

const headersHandler = async (url, event, context) => {
  try {
    const requestTimeout = parseInt(process.env.HEADERS_TIMEOUT || '8000', 10);
    const response = await axios.get(url, {
      timeout: requestTimeout,
      validateStatus: function (status) {
        return status >= 200 && status < 600; // Resolve only if the status code is less than 600
      },
      maxRedirects: 5,
    });

    return response.headers;
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      throw new Error(`Request timed out after ${error.timeout || 'unknown'}ms. The target server may be slow to respond.`);
    }
    throw new Error(`Failed to fetch headers: ${error.message}`);
  }
};

export const handler = middleware(headersHandler, 'headers');
export default handler;
