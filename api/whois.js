import net from 'net';
import psl from 'psl';
import axios from 'axios';
import middleware from './_common/middleware.js';

const getBaseDomain = (url) => {
  let protocol = '';
  if (url.startsWith('http://')) {
      protocol = 'http://';
  } else if (url.startsWith('https://')) {
      protocol = 'https://';
  }
  let noProtocolUrl = url.replace(protocol, '');
  const parsed = psl.parse(noProtocolUrl);
  return protocol + parsed.domain;
};

const parseWhoisData = (data) => {
  if (data.includes('No match for')) {
    return { error: 'No matches found for domain in internic database'};
  }
  
  const lines = data.split('\r\n');
  const parsedData = {};

  let lastKey = '';

  for (const line of lines) {
    const index = line.indexOf(':');
    if (index === -1) {
      if (lastKey !== '') {
        parsedData[lastKey] += ' ' + line.trim();
      }
      continue;
    }
    let key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    if (value.length === 0) continue;
    key = key.replace(/\W+/g, '_');
    lastKey = key;

    parsedData[key] = value;
  }

  return parsedData;
};

const fetchFromInternic = async (hostname) => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      client.destroy();
      reject(new Error('Internic WHOIS request timed out after 8000ms'));
    }, 8000);

    const client = net.createConnection({ port: 43, host: 'whois.internic.net' }, () => {
      client.write(hostname + '\r\n');
    });

    let data = '';
    client.on('data', (chunk) => {
      data += chunk;
    });

    client.on('end', () => {
      clearTimeout(timeout);
      try {
        const parsedData = parseWhoisData(data);
        resolve(parsedData);
      } catch (error) {
        reject(new Error(`Failed to parse WHOIS data: ${error.message}`));
      }
    });

    client.on('error', (err) => {
      clearTimeout(timeout);
      reject(new Error(`Internic WHOIS connection failed: ${err.message}`));
    });

    client.on('timeout', () => {
      clearTimeout(timeout);
      client.destroy();
      reject(new Error('Internic WHOIS connection timed out'));
    });
  });
};

const fetchFromMyAPI = async (hostname) => {
  try {
    const response = await axios.post('https://whois-api-zeta.vercel.app/', {
      domain: hostname
    }, {
      timeout: 8000
    });
    return response.data;
  } catch (error) {
    console.warn(`WHOIS API fallback failed for ${hostname}: ${error.message}`);
    return null;
  }
};

const whoisHandler = async (url) => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'http://' + url;
  }

  let hostname;
  try {
    hostname = getBaseDomain(new URL(url).hostname);
  } catch (error) {
    throw new Error(`Unable to parse URL: ${error}`);
  }

  // Try both WHOIS sources with graceful fallback
  const results = await Promise.allSettled([
    fetchFromInternic(hostname),
    fetchFromMyAPI(hostname)
  ]);

  const internicData = results[0].status === 'fulfilled' ? results[0].value : null;
  const whoisData = results[1].status === 'fulfilled' ? results[1].value : null;

  // If both failed, provide helpful error message
  if (!internicData && !whoisData) {
    const errors = results.map((result, index) =>
      result.status === 'rejected' ? result.reason.message : null
    ).filter(Boolean);

    return {
      error: `WHOIS lookup failed for ${hostname}. Both Internic and fallback API are unavailable.`,
      details: errors
    };
  }

  return {
    internicData,
    whoisData
  };
};

export const handler = middleware(whoisHandler, 'whois');
export default handler;

