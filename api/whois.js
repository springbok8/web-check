import net from 'net';
import psl from 'psl';
import axios from 'axios';
import middleware from './_common/middleware.js';

const getBaseDomain = (hostname) => {
  // Remove any protocol if present
  let cleanHostname = hostname.replace(/^https?:\/\//, '');
  
  // Remove any path, query params, or fragments
  cleanHostname = cleanHostname.split('/')[0].split('?')[0].split('#')[0];
  
  // Parse the domain using psl
  const parsed = psl.parse(cleanHostname);
  
  // Return the domain, or the input if parsing fails
  return parsed.domain || cleanHostname;
};

const parseWhoisData = (data) => {
  if (!data || typeof data !== 'string') {
    return { error: 'Invalid whois data received' };
  }

  if (data.includes('No match for') || data.includes('No matching record')) {
    return { error: 'No matches found for domain in internic database'};
  }
  
  const lines = data.split(/\r?\n/);
  const parsedData = {};
  let lastKey = '';

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    const index = trimmedLine.indexOf(':');
    if (index === -1) {
      // Continue previous field if we have one
      if (lastKey && parsedData[lastKey]) {
        parsedData[lastKey] += ' ' + trimmedLine;
      }
      continue;
    }

    let key = trimmedLine.slice(0, index).trim();
    const value = trimmedLine.slice(index + 1).trim();
    
    if (!key || !value) continue;
    
    // Clean up key for consistent naming
    key = key.replace(/\W+/g, '_').toLowerCase();
    lastKey = key;

    // Handle multiple values for the same key
    if (parsedData[key]) {
      if (Array.isArray(parsedData[key])) {
        parsedData[key].push(value);
      } else {
        parsedData[key] = [parsedData[key], value];
      }
    } else {
      parsedData[key] = value;
    }
  }

  return Object.keys(parsedData).length > 0 ? parsedData : { error: 'No valid whois data found' };
};

const fetchFromInternic = async (hostname) => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      client.destroy();
      reject(new Error('Whois lookup timeout'));
    }, 10000); // 10 second timeout

    const client = net.createConnection({ port: 43, host: 'whois.internic.net' }, () => {
      client.write(hostname + '\r\n');
    });

    let data = '';
    client.on('data', (chunk) => {
      data += chunk.toString();
    });

    client.on('end', () => {
      clearTimeout(timeout);
      try {
        const parsedData = parseWhoisData(data);
        resolve(parsedData);
      } catch (error) {
        reject(new Error(`Failed to parse whois data: ${error.message}`));
      }
    });

    client.on('error', (err) => {
      clearTimeout(timeout);
      reject(new Error(`Whois connection error: ${err.message}`));
    });
  });
};

const fetchFromMyAPI = async (hostname) => {
  try {
    const response = await axios.post('https://whois-api-zeta.vercel.app/', {
      domain: hostname
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching data from your API:', error.message);
    return null;
  }
};

const whoisHandler = async (url) => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'http://' + url;
  }

  let hostname;
  try {
    const urlObj = new URL(url);
    hostname = getBaseDomain(urlObj.hostname);
  } catch (error) {
    throw new Error(`Unable to parse URL: ${error.message}`);
  }

  // Validate that we have a proper domain
  if (!hostname || hostname.length === 0) {
    throw new Error('Invalid domain extracted from URL');
  }

  try {
    const [internicData, whoisData] = await Promise.all([
      fetchFromInternic(hostname).catch(err => ({ error: `Internic lookup failed: ${err.message}` })),
      fetchFromMyAPI(hostname).catch(err => ({ error: `API lookup failed: ${err.message}` }))
    ]);

    return {
      domain: hostname,
      internicData,
      whoisData
    };
  } catch (error) {
    throw new Error(`Whois lookup failed: ${error.message}`);
  }
};

export const handler = middleware(whoisHandler);
export default handler;

