// Simple rule-based scoring; later replace with ML classifier
export function scoreIndicators(ind) {
  let score = 0;
  const reasons = [];

  // VirusTotal signal
  if (ind?.vt?.engines_malicious) {
    const ratio = ind.vt.engines_malicious / (ind.vt.engines_total || 1);
    if (ratio > 0.05) {
      score += 40;
      reasons.push(`${ind.vt.engines_malicious}/${ind.vt.engines_total} VT engines flagged`);
    } else if (ratio > 0) {
      score += 25;
      reasons.push(`${ind.vt.engines_malicious} VT flags`);
    }
  }

  // Google Safe Browsing
  if (ind?.gsb?.matches?.length) {
    score += 50;
    reasons.push(`Google Safe Browsing: ${ind.gsb.matches.join(',')}`);
  }

  // (PhishTank integration removed)

  // Domain age
  if (ind?.whois?.daysOld !== undefined) {
    if (ind.whois.daysOld < 30) {
      score += 20;
      reasons.push(`Domain age ${ind.whois.daysOld}d`);
    } else if (ind.whois.daysOld < 180) {
      score += 10;
      reasons.push(`Young domain ${ind.whois.daysOld}d`);
    }
  }

  // Redirect chain
  if (ind?.redirects?.count && ind.redirects.count > 3) {
    score += 10;
    reasons.push(`Redirects: ${ind.redirects.count}`);
  }

  // Suspicious content (only score if combined with other red flags)
  const hasOtherRedFlags = score > 0; // domain age, VT, GSB, redirects, etc.
  if (ind?.content?.suspiciousKeywords?.length && hasOtherRedFlags) {
    score += Math.min(10, ind.content.suspiciousKeywords.length * 2);
    reasons.push('Suspicious keywords on untrusted domain');
  }
  if (ind?.content?.hasObfuscatedJS) {
    score += 15;
    reasons.push('Obfuscated JS');
  }

  // SSL anomalies
  if (ind?.ssl && ind.ssl.valid === false) {
    score += 10;
    reasons.push('Invalid SSL');
  }

  // Cap score
  if (score > 100) score = 100;

  let verdict = 'safe';
  if (score >= 70) verdict = 'malicious';
  else if (score >= 40) verdict = 'suspicious';

  return { verdict, confidence: score, reasons };
}
