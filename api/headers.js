import axios from 'axios';
import middleware from './_common/middleware.js';

const headersHandler = async (url, event, context) => {
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      validateStatus: function (status) {
        return status >= 200 && status < 600; // Resolve only if the status code is less than 600
      },
    });

    return response.headers;
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      throw new Error(`Request timed out after 10 seconds when fetching headers for ${url}`);
    }
    throw new Error(`Failed to fetch headers: ${error.message}`);
  }
};

export const handler = middleware(headersHandler);
export default handler;
