import React, { useState } from 'react';
import { scanUrl } from '../lib/api.js';

export default function UrlForm({ onResults, setError, setLoading }) {
  const [text, setText] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const lines = text.split(/\s+/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;
    setLoading(true);
    try {
      const scans = [];
      for (const url of lines) {
        const data = await scanUrl(url);
        scans.push(data);
      }
      onResults(scans);
    } catch (err) {
      setError(err.message || 'Scan failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>URLs (one or multiple)</label>
      <textarea placeholder="https://example.com" value={text} onChange={e => setText(e.target.value)} />
      <button className="btn" type="submit">Scan URLs</button>
    </form>
  );
}
