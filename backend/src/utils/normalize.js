import punycode from 'punycode';

export function normalizeUrl(input) {
  if (!input || typeof input !== 'string') throw new Error('URL is required');
  let urlStr = input.trim();
  if (!/^https?:\/\//i.test(urlStr)) {
    urlStr = 'http://' + urlStr; // default to http; target site may redirect to https
  }
  const url = new URL(urlStr);
  const hostname = url.hostname.toLowerCase();
  const asciiHost = punycode.toASCII(hostname);
  url.hostname = asciiHost;
  // remove default ports
  if ((url.protocol === 'http:' && url.port === '80') || (url.protocol === 'https:' && url.port === '443')) {
    url.port = '';
  }
  // strip trailing slash in pathname if root
  if (url.pathname === '/') url.pathname = '';
  return url.toString();
}

export function extractDomain(urlStr) {
  const u = new URL(urlStr);
  return u.hostname;
}
