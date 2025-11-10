function probableFromScore(avg) {
  if (avg >= 85) return 'High risk — likely malicious (phishing/malware)';
  if (avg >= 60) return 'Elevated risk — likely suspicious';
  if (avg >= 30) return 'Low risk — likely safe but be cautious';
  return 'Minimal risk — likely safe';
}

export function aggregateOverall(items) {
  if (!items || !items.length) return { verdict: 'unknown', confidence: 0, summary: 'No scans yet' };
  // Weighted sum: malicious=100, suspicious=60, safe=10, unknown=30 (fallback)
  let total = 0;
  for (const i of items) {
    const v = (i.verdict || 'unknown');
    if (v === 'malicious') total += 100;
    else if (v === 'suspicious') total += 60;
    else if (v === 'safe') total += 10;
    else total += 30;
  }
  const avg = total / items.length;
  let verdict = 'safe';
  if (avg >= 75) verdict = 'malicious';
  else if (avg >= 40) verdict = 'suspicious';
  const summary = `${items.length} link(s) scanned. Overall average risk score ${Math.round(avg)}.`;
  const probable = probableFromScore(avg);
  return { verdict, confidence: avg, summary, probable };
}
