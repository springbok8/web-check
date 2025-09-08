const normalizeUrl = (url) => {
  return url.startsWith('http') ? url : `https://${url}`;
};

// If present, set a shorter timeout for API requests
const TIMEOUT = process.env.API_TIMEOUT_LIMIT ? parseInt(process.env.API_TIMEOUT_LIMIT, 10) : 60000;

// Per-endpoint timeout configurations (in milliseconds)
const ENDPOINT_TIMEOUTS = {
  'cookies': process.env.COOKIES_TIMEOUT || 15000,
  'sitemap': process.env.SITEMAP_TIMEOUT || 10000,
  'rank': process.env.RANK_TIMEOUT || 8000,
  'ports': process.env.PORTS_TIMEOUT || 12000,
  'tech-stack': process.env.TECH_STACK_TIMEOUT || 20000,
  'features': process.env.FEATURES_TIMEOUT || 15000,
  'whois': process.env.WHOIS_TIMEOUT || 10000,
  'trace-route': process.env.TRACE_ROUTE_TIMEOUT || 15000,
  'threats': process.env.THREATS_TIMEOUT || 12000,
  'quality': process.env.QUALITY_TIMEOUT || 30000,
  'screenshot': process.env.SCREENSHOT_TIMEOUT || 25000,
  'default': TIMEOUT
};

// Get timeout for specific endpoint
const getTimeoutForEndpoint = (endpoint) => {
  const endpointName = endpoint ? endpoint.split('/').pop() : 'default';
  return parseInt(ENDPOINT_TIMEOUTS[endpointName] || ENDPOINT_TIMEOUTS.default, 10);
};

// Retry configuration
const RETRY_CONFIG = {
  maxRetries: parseInt(process.env.API_MAX_RETRIES || '2', 10),
  retryDelay: parseInt(process.env.API_RETRY_DELAY || '1000', 10),
  retryableErrors: ['ECONNRESET', 'ENOTFOUND', 'ECONNREFUSED', 'ETIMEDOUT', 'ECONNABORTED']
};

// Check if error is retryable
const isRetryableError = (error) => {
  if (!error) return false;

  // Check for network-related errors
  if (RETRY_CONFIG.retryableErrors.includes(error.code)) {
    return true;
  }

  // Check for timeout errors
  if (error.message && error.message.includes('timeout')) {
    return true;
  }

  // Check for 5xx server errors (but not 4xx client errors)
  if (error.response && error.response.status >= 500 && error.response.status < 600) {
    return true;
  }

  return false;
};

// Retry wrapper function
const withRetry = async (fn, maxRetries = RETRY_CONFIG.maxRetries, delay = RETRY_CONFIG.retryDelay) => {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry on the last attempt or if error is not retryable
      if (attempt === maxRetries || !isRetryableError(error)) {
        throw error;
      }

      // Wait before retrying (exponential backoff)
      const waitTime = delay * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }

  throw lastError;
};

// If present, set CORS allowed origins for responses
const ALLOWED_ORIGINS = process.env.API_CORS_ORIGIN || '*';

// Disable everything :( Setting this env var will turn off the instance, and show message
const DISABLE_EVERYTHING = !!process.env.VITE_DISABLE_EVERYTHING;

// Set the platform currently being used
let PLATFORM = 'NETLIFY';
if (process.env.PLATFORM) { PLATFORM = process.env.PLATFORM.toUpperCase(); }
else if (process.env.VERCEL) { PLATFORM = 'VERCEL'; }
else if (process.env.WC_SERVER) { PLATFORM = 'NODE'; }

// Define the headers to be returned with each response
const headers = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGINS,
  'Access-Control-Allow-Credentials': true,
  'Content-Type': 'application/json;charset=UTF-8',
};

const timeoutErrorMsg = 'You can re-trigger this request, by clicking "Retry"\n'
+ 'If you\'re running your own instance of Web Check, then you can '
+ 'resolve this issue, by increasing the timeout limit in the '
+ '`API_TIMEOUT_LIMIT` environmental variable to a higher value (in milliseconds), '
+ 'or if you\'re hosting on Vercel increase the maxDuration in vercel.json.\n\n'
+ `The public instance currently has a lower timeout of ${TIMEOUT}ms `
+ 'in order to keep running costs affordable, so that Web Check can '
+ 'remain freely available for everyone.';

const disabledErrorMsg = 'Error - WebCheck Temporarily Disabled.\n\n'
+ 'We\'re sorry, but due to the increased cost of running Web Check '
+ 'we\'ve had to temporatily disable the public instand. '
+ 'We\'re activley looking for affordable ways to keep Web Check running, '
+ 'while free to use for everybody.\n'
+ 'In the meantime, since we\'ve made our code free and open source, '
+ 'you can get Web Check running on your own system, by following the instructions in our GitHub repo';

// A middleware function used by all API routes on all platforms
const commonMiddleware = (handler, endpointName = null) => {

  // Create a timeout promise, to throw an error if a request takes too long
  const createTimeoutPromise = (timeoutMs, endpoint = null) => {
    return new Promise((_, reject) => {
      setTimeout(() => {
        const endpointInfo = endpoint ? ` for ${endpoint}` : '';
        reject(new Error(`Request timed-out after ${timeoutMs} ms${endpointInfo}. This may be due to the target server being slow to respond, network issues, or the external service being temporarily unavailable.`));
      }, timeoutMs);
    });
  };

  // Vercel
  const vercelHandler = async (request, response) => {

    if (DISABLE_EVERYTHING) {
      response.status(503).json({ error: disabledErrorMsg });
    }

    const queryParams = request.query || {};
    const rawUrl = queryParams.url;

    if (!rawUrl) {
      return response.status(500).json({ error: 'No URL specified' });
    }

    const url = normalizeUrl(rawUrl);
    const timeoutMs = getTimeoutForEndpoint(endpointName);

    try {
      // Race the handler against the timeout with retry mechanism
      const handlerResponse = await Promise.race([
        withRetry(() => handler(url, request)),
        createTimeoutPromise(timeoutMs, endpointName)
      ]);

      if (handlerResponse.body && handlerResponse.statusCode) {
        response.status(handlerResponse.statusCode).json(handlerResponse.body);
      } else {
        response.status(200).json(
          typeof handlerResponse === 'object' ? handlerResponse : JSON.parse(handlerResponse)
        );
      }
    } catch (error) {
      let errorCode = 500;
      if (error.message.includes('timed-out') || response.statusCode === 504) {
        errorCode = 408;
        error.message = `${error.message}\n\n${timeoutErrorMsg.replace(`${TIMEOUT}ms`, `${timeoutMs}ms`)}`;
      }
      response.status(errorCode).json({ error: error.message });
    }
  };

  // Netlify
  const netlifyHandler = async (event, context, callback) => {
    const queryParams = event.queryStringParameters || event.query || {};
    const rawUrl = queryParams.url;

    if (DISABLE_EVERYTHING) {
      callback(null, {
        statusCode: 503,
        body: JSON.stringify({ error: 'Web-Check is temporarily disabled. Please try again later.' }),
        headers,
      });
      return;
    }

    if (!rawUrl) {
      callback(null, {
        statusCode: 500,
        body: JSON.stringify({ error: 'No URL specified' }),
        headers,
      });
      return;
    }

    const url = normalizeUrl(rawUrl);
    const timeoutMs = getTimeoutForEndpoint(endpointName);

    try {
      // Race the handler against the timeout with retry mechanism
      const handlerResponse = await Promise.race([
        withRetry(() => handler(url, event, context)),
        createTimeoutPromise(timeoutMs, endpointName)
      ]);

      if (handlerResponse.body && handlerResponse.statusCode) {
        callback(null, handlerResponse);
      } else {
        callback(null, {
          statusCode: 200,
          body: typeof handlerResponse === 'object' ? JSON.stringify(handlerResponse) : handlerResponse,
          headers,
        });
      }
    } catch (error) {
      callback(null, {
        statusCode: 500,
        body: JSON.stringify({ error: error.message }),
        headers,
      });
    }
  };

  // The format of the handlers varies between platforms
  const nativeMode = (['VERCEL', 'NODE'].includes(PLATFORM));
  return nativeMode ? vercelHandler : netlifyHandler;
};

if (PLATFORM === 'NETLIFY') {
  module.exports = commonMiddleware;
}

export default commonMiddleware;
