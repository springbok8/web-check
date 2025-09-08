import axios from 'axios';
import puppeteer from 'puppeteer';
import middleware from './_common/middleware.js';

const getPuppeteerCookies = async (url) => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();

    // Set a reasonable timeout for page navigation
    const puppeteerTimeout = parseInt(process.env.PUPPETEER_TIMEOUT || '10000', 10);

    // Navigate to the page with timeout
    await page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: puppeteerTimeout
    });

    return await page.cookies();
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new Error(`Page navigation timed out after ${puppeteerTimeout}ms. The target website may be slow to respond.`);
    }
    throw error;
  } finally {
    await browser.close();
  }
};

const cookieHandler = async (url) => {
  let headerCookies = null;
  let clientCookies = null;

  // Get header cookies with timeout
  try {
    const axiosTimeout = parseInt(process.env.AXIOS_TIMEOUT || '8000', 10);
    const response = await axios.get(url, {
      withCredentials: true,
      maxRedirects: 5,
      timeout: axiosTimeout,
    });
    headerCookies = response.headers['set-cookie'];
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      return { error: `Request timed out after ${error.timeout || 'unknown'}ms. The target server may be slow to respond.` };
    } else if (error.response) {
      return { error: `Request failed with status ${error.response.status}: ${error.message}` };
    } else if (error.request) {
      return { error: `No response received: ${error.message}` };
    } else {
      return { error: `Error setting up request: ${error.message}` };
    }
  }

  // Get client-side cookies with Puppeteer
  try {
    clientCookies = await getPuppeteerCookies(url);
  } catch (error) {
    console.warn(`Failed to get client cookies: ${error.message}`);
    clientCookies = null;
  }

  if (!headerCookies && (!clientCookies || clientCookies.length === 0)) {
    return { skipped: 'No cookies found on this website' };
  }

  return { headerCookies, clientCookies };
};

export const handler = middleware(cookieHandler, 'cookies');
export default handler;
