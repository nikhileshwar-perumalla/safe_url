import React, { useRef, useState } from 'react';
import Tesseract from 'tesseract.js';
import { scanUrl } from '../lib/api.js';

const URL_REGEX = /(https?:\/\/[^\s)"'>]+|www\.[^\s)"'>]+)/gi;

export default function ImageUpload({ onResults, setError, setLoading }) {
  const fileRef = useRef();
  const [preview, setPreview] = useState('');
  const [extracted, setExtracted] = useState([]);

  async function handleFile(e) {
    setError('');
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setPreview(url);
    setLoading(true);
    try {
      const { data } = await Tesseract.recognize(f, 'eng', { logger: () => {} });
      const text = data?.text || '';
      const urls = Array.from(new Set((text.match(URL_REGEX) || []).map(u => (u.startsWith('http') ? u : 'http://' + u))));
      setExtracted(urls);
      if (!urls.length) throw new Error('No links found in image');
      const scans = [];
      for (const u of urls) {
        const result = await scanUrl(u);
        scans.push(result);
      }
      onResults(scans);
    } catch (err) {
      setError(err.message || 'Failed to extract links from image');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <label>Upload Image (detect links)</label>
      <div className="row">
        <input type="file" accept="image/*" ref={fileRef} onChange={handleFile} />
      </div>
      {preview && <div className="small" style={{marginTop:8}}>Preview:</div>}
      {preview && <img className="screenshot" src={preview} alt="preview" />}
      {!!extracted.length && (
        <div className="small" style={{marginTop:8}}>Detected links: {extracted.join(', ')}</div>
      )}
    </div>
  );
}
