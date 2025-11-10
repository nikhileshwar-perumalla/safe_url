import React, { useEffect, useState } from 'react';
import { getHistory } from '../lib/api.js';

export default function History() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await getHistory();
        setItems(res.items || []);
      } catch {}
    })();
  }, []);

  if (!items.length) return null;

  return (
    <div>
      <h3 style={{marginTop:0}}>Recent History</h3>
      <div className="list">
        {items.slice(0,6).map(it => (
          <div className="card" key={it._id}>
            <div className="row" style={{justifyContent:'space-between'}}>
              <div style={{overflow:'hidden', textOverflow:'ellipsis'}}>{it.normalized_url || it.url}</div>
              <span className={`badge ${it.verdict}`}>{it.verdict?.toUpperCase()}</span>
            </div>
            <div className="small">{new Date(it.updatedAt).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
