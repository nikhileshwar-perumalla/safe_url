import whois from 'whois-json';

export async function whoisLookup(domain) {
  try {
    const data = await whois(domain, { follow: 3, server: null, verbose: false, bind: null });
    const creationDate = parseDate(data?.creationDate || data?.createdDate || data?.registered);
    const expirationDate = parseDate(data?.expiryDate || data?.expires || data?.registrarRegistrationExpirationDate);
    let daysOld;
    if (creationDate) {
      const diffMs = Date.now() - creationDate.getTime();
      daysOld = Math.floor(diffMs / (24 * 3600 * 1000));
    }
    return {
      registrar: data?.registrar || data?.registrant || undefined,
      creationDate,
      expirationDate,
      daysOld,
    };
  } catch {
    return {};
  }
}

function parseDate(d) {
  if (!d) return undefined;
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? undefined : dt;
}
