const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

export async function scanUrl(url) {
  const res = await fetch(`${API_BASE}/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) throw new Error(`Scan failed (${res.status})`);
  return res.json();
}

export async function getScanById(id) {
  const res = await fetch(`${API_BASE}/scan/${id}`);
  if (!res.ok) throw new Error('Not found');
  return res.json();
}

export async function getHistory(page = 1, limit = 10) {
  const res = await fetch(`${API_BASE}/history?page=${page}&limit=${limit}`);
  if (!res.ok) throw new Error('History failed');
  return res.json();
}
