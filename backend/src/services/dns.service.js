import dns from 'dns/promises';

export async function dnsResolve(domain) {
  try {
    const ips = await dns.resolve(domain, 'A');
    // ASN / geo lookups would require extra API; placeholder only.
    return { ips, asn: undefined, country: undefined };
  } catch {
    return { ips: [] };
  }
}
