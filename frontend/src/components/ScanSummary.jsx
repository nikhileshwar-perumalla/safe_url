import React, { useState } from 'react';

function Badge({ verdict, confidence }) {
  return (
    <span className={`badge ${verdict}`}>
      {verdict.toUpperCase()} · {Math.round(confidence)}%
    </span>
  );
}

function formatDate(d) {
  if (!d) return 'N/A';
  const date = new Date(d);
  return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function LinkDetails({ item }) {
  const [expanded, setExpanded] = useState(false);
  const ind = item.indicators || {};

  const suspiciousItems = [];
  if (ind?.whois?.daysOld !== undefined && ind.whois.daysOld < 90) {
    suspiciousItems.push(`Domain registered only ${ind.whois.daysOld} days ago`);
  }
  if (ind?.ssl?.valid === false) {
    suspiciousItems.push('Invalid or expired SSL certificate');
  }
  if (ind?.content?.hasObfuscatedJS) {
    suspiciousItems.push('Obfuscated JavaScript detected');
  }
  // Only show keyword warning if domain is young or has other red flags
  if (ind?.content?.suspiciousKeywords?.length && (ind?.whois?.daysOld < 180 || ind?.ssl?.valid === false)) {
    suspiciousItems.push(`Suspicious keywords found: ${ind.content.suspiciousKeywords.slice(0, 3).join(', ')}`);
  }
  if (ind?.redirects?.count > 3) {
    suspiciousItems.push(`Unusual redirect chain (${ind.redirects.count} redirects)`);
  }

  return (
    <div className="card" key={item._id || item.url}>
      <h4>
        <span style={{ wordBreak: 'break-all' }}>{item.normalized_url || item.url}</span>
        <Badge verdict={item.verdict || 'unknown'} confidence={item.confidence || 0} />
      </h4>

      {/* Quick summary */}
      <div className="small" style={{ marginTop: 6, marginBottom: 8 }}>
        <strong>Security Engines:</strong> VT: {ind?.vt?.engines_malicious || 0}/{ind?.vt?.engines_total || 0} flagged
        {ind?.gsb?.matches?.length > 0 && ` · Google Safe Browsing: ${ind.gsb.matches.join(', ')}`}
        {!ind?.gsb?.matches?.length && ' · Google Safe Browsing: Clean'}
      </div>

      {/* Top reasons */}
      {item.reasons && item.reasons.length > 0 && (
        <div style={{ marginBottom: 8 }}>
          <strong className="small">Why this verdict:</strong>
          <ul style={{ margin: '4px 0 0 20px', padding: 0 }}>
            {item.reasons.slice(0, 5).map((r, i) => (
              <li key={i} className="small">{r}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Domain & SSL Timeline */}
      {(ind?.whois || ind?.ssl) && (
        <div style={{ marginBottom: 8 }}>
          <strong className="small">Timeline & Registration:</strong>
          <div className="small" style={{ marginLeft: 10, marginTop: 4 }}>
            {ind?.whois?.registrar && `Registrar: ${ind.whois.registrar}`}
            {ind?.whois?.creationDate && ` · Created: ${formatDate(ind.whois.creationDate)}`}
            {ind?.whois?.daysOld !== undefined && ` (${ind.whois.daysOld} days old)`}
            {ind?.whois?.expirationDate && ` · Expires: ${formatDate(ind.whois.expirationDate)}`}
            <br />
            {ind?.ssl?.issuer && `SSL Issuer: ${ind.ssl.issuer}`}
            {ind?.ssl?.validTo && ` · Valid until: ${formatDate(ind.ssl.validTo)}`}
            {ind?.ssl?.valid === false && ' · ⚠️ SSL INVALID'}
          </div>
        </div>
      )}

      {/* Suspicious indicators */}
      {suspiciousItems.length > 0 && (
        <div style={{ marginBottom: 8 }}>
          <strong className="small" style={{ color: 'var(--danger)' }}>⚠️ Suspicious Indicators:</strong>
          <ul style={{ margin: '4px 0 0 20px', padding: 0 }}>
            {suspiciousItems.map((s, i) => (
              <li key={i} className="small">{s}</li>
            ))}
          </ul>
        </div>
      )}

      {/* urlscan screenshot - shown only if already available */}
      {item.screenshot_url && (
        <div style={{ marginTop: 10 }}>
          <strong className="small">urlscan.io Screenshot:</strong>
          <img className="screenshot" src={item.screenshot_url} alt="urlscan screenshot" style={{ marginTop: 6 }} />
          {ind?.urlscan?.reportUrl && (
            <div className="small" style={{ marginTop: 4 }}>
              <a href={ind.urlscan.reportUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                View full urlscan report →
              </a>
            </div>
          )}
        </div>
      )}
      {!item.screenshot_url && ind?.urlscan?.status === 'pending' && (
        <div className="small" style={{ marginTop: 10, color: 'var(--muted)' }}>
          📸 urlscan.io screenshot is processing (usually takes 10-30 seconds). Refresh the page in a moment to see it.
        </div>
      )}

      {/* Expandable raw data */}
      <div style={{ marginTop: 10 }}>
        <button
          className="small"
          style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: 0 }}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '▼ Hide' : '▶ Show'} raw indicators
        </button>
        {expanded && (
          <pre className="small" style={{ background: '#f9fafb', padding: 10, borderRadius: 6, marginTop: 6, overflow: 'auto', maxHeight: 300 }}>
            {JSON.stringify(ind, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}

export default function ScanSummary({ overall, items, onItemsChange }) {
  return (
    <div>
      <h3 style={{marginTop:0}}>Overall</h3>
      <div className="card">
        <div className="row" style={{justifyContent:'space-between', alignItems:'center'}}>
          <div><Badge verdict={overall.verdict} confidence={overall.confidence} /></div>
          <div className="small">{overall.summary}</div>
        </div>
        <div className="small" style={{marginTop:6}}><strong>Probably:</strong> {overall.probable}</div>
      </div>

      <h3>Details</h3>
      <div className="list">
        {items.map((it) => (
          <LinkDetails key={it._id || it.url} item={it} />
        ))}
      </div>
    </div>
  );
}
