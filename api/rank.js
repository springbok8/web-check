import axios from 'axios';
import middleware from './_common/middleware.js';

const rankHandler = async (url) => {
  const domain = url ? new URL(url).hostname : null;
  if (!domain) throw new Error('Invalid URL');

  try {
    const requestTimeout = parseInt(process.env.RANK_REQUEST_TIMEOUT || '8000', 10);
    const auth = process.env.TRANCO_API_KEY ? // Auth is optional.
      { auth: { username: process.env.TRANCO_USERNAME, password: process.env.TRANCO_API_KEY } }
      : {};

    const config = {
      timeout: requestTimeout,
      ...auth
    };

    const response = await axios.get(
      `https://tranco-list.eu/api/ranks/domain/${domain}`,
      config
    );

    if (!response.data || !response.data.ranks || response.data.ranks.length === 0) {
      return { skipped: `${domain} isn't ranked in the top 100 million sites yet.`};
    }
    return response.data;
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      return { error: `Request timed out after ${error.timeout || 'unknown'}ms. The Tranco ranking service may be temporarily unavailable.` };
    }
    return { error: `Unable to fetch rank: ${error.message}` };
  }
};

export const handler = middleware(rankHandler, 'rank');
export default handler;

