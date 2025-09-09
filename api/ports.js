import net from 'net';
import middleware from './_common/middleware.js';

// A list of commonly used ports.
const DEFAULT_PORTS_TO_CHECK = [
  20, 21, 22, 23, 25, 53, 80, 67, 68, 69,
  110, 119, 123, 143, 156, 161, 162, 179, 194,
  389, 443, 587, 993, 995,
  3000, 3306, 3389, 5060, 5900, 8000, 8080, 8888
];
/*
 * Checks if the env PORTS_TO_CHECK is set, if so the string is split via "," to get an array of ports to check.
 * If the env is not set, return the default commonly used ports.
 */
const PORTS = process.env.PORTS_TO_CHECK ? process.env.PORTS_TO_CHECK.split(",") : DEFAULT_PORTS_TO_CHECK

async function checkPort(port, domain) {
    return new Promise((resolve, reject) => {
        const socket = new net.Socket();

        socket.setTimeout(1500);

        socket.once('connect', () => {
            socket.destroy();
            resolve(port);
        });

        socket.once('timeout', () => {
          socket.destroy();
          reject(new Error(`Timeout at port: ${port}`));
        });

        socket.once('error', (e) => {
            socket.destroy();
            reject(e);
        });
        
        socket.connect(port, domain);
    });
}

const portsHandler = async (url, event, context) => {
  const domain = url.replace(/(^\w+:|^)\/\//, '').split('/')[0];
  
  const openPorts = [];
  const failedPorts = [];

  try {
    // Use Promise.allSettled with a global timeout for better performance
    const portCheckPromises = PORTS.map(port => 
      checkPort(port, domain)
        .then(() => ({ status: 'fulfilled', port, open: true }))
        .catch(() => ({ status: 'rejected', port, open: false }))
    );

    // Set a reasonable timeout for all port checks
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Port scanning timed out after 30 seconds')), 30000)
    );

    const results = await Promise.race([
      Promise.allSettled(portCheckPromises),
      timeoutPromise
    ]);

    // Process results
    results.forEach(result => {
      if (result.status === 'fulfilled') {
        if (result.value.open) {
          openPorts.push(result.value.port);
        } else {
          failedPorts.push(result.value.port);
        }
      } else {
        // Handle rejected promises (shouldn't happen with allSettled, but just in case)
        failedPorts.push(result.reason?.port || 'unknown');
      }
    });

    // Sort ports before returning
    openPorts.sort((a, b) => a - b);
    failedPorts.sort((a, b) => a - b);
    
    return { openPorts, failedPorts };

  } catch (error) {
    if (error.message.includes('timed out')) {
      throw new Error(`Port scanning timed out for ${domain}. Try reducing the number of ports to check.`);
    }
    throw new Error(`Port scanning failed for ${domain}: ${error.message}`);
  }
};

const errorResponse = (message, statusCode = 444) => {
  return { error: message };
};

export const handler = middleware(portsHandler);
export default handler;
