import tls from 'tls';

export async function sslInfo(domain) {
  return new Promise(resolve => {
    const socket = tls.connect(443, domain, { servername: domain, timeout: 6000 }, () => {
      const cert = socket.getPeerCertificate();
      if (cert && Object.keys(cert).length) {
        resolve({ valid: true, issuer: cert.issuer?.O, validTo: cert.valid_to ? new Date(cert.valid_to) : undefined });
      } else {
        resolve({ valid: false });
      }
      socket.end();
    });
    socket.on('error', () => resolve({ valid: false }));
    socket.on('timeout', () => {
      socket.destroy();
      resolve({ valid: false });
    });
  });
}
