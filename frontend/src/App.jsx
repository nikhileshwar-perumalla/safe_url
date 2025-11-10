import React, { useMemo, useState } from 'react';
import UrlForm from './components/UrlForm.jsx';
import ScanSummary from './components/ScanSummary.jsx';
import History from './components/History.jsx';
import { aggregateOverall } from './lib/aggregate.js';

export default function App() {
  const [results, setResults] = useState([]); // array of {id,url,verdict,confidence,reasons,screenshot_url}
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const overall = useMemo(() => aggregateOverall(results), [results]);

  return (
    <div className="app-container">
      <header className="app-header">Safe URL</header>
      <main className="grid">
        <section className="panel left">
          <h2>Scan URLs</h2>
          <p className="muted">Paste one or more URLs (one per line or space-separated). We'll scan them with VirusTotal, Google Safe Browsing, and urlscan.io, then compute an overall risk score and show detailed security indicators.</p>
          <UrlForm onResults={(r) => setResults(r)} setError={setError} setLoading={setLoading} />
        </section>
        <section className="panel right">
          {!results.length && !loading && (
            <div className="placeholder">
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <div>Enter URLs to get started</div>
              <div className="small" style={{ marginTop: 8 }}>We'll show security verdicts, domain registration info, SSL details, suspicious indicators, and urlscan.io screenshots.</div>
            </div>
          )}
          {loading && <div className="loader">Scanning…</div>}
          {error && <div className="error">{error}</div>}
          {!!results.length && (
            <ScanSummary overall={overall} items={results} onItemsChange={setResults} />
          )}
        </section>
      </main>
      <section className="panel">
        <History />
      </section>
    </div>
  );
}
