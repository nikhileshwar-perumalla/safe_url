import axios from 'axios';
import ScanResult from '../models/ScanResult.js';

export async function urlscanSubmitAndMaybePoll(scanId, url) {
  const apiKey = process.env.URLSCAN_API_KEY;
  if (!apiKey) return { status: 'pending' };
  try {
    const body = { url, visibility: process.env.URLSCAN_VISIBILITY || 'unlisted' };
    const { data } = await axios.post('https://urlscan.io/api/v1/scan/', body, {
      headers: { 'API-Key': apiKey, 'Content-Type': 'application/json' },
      timeout: 8000,
    });
    const uuid = data?.uuid;
    const task = data?.api;
    // Poll a few times quickly (MVP). For production, use async worker queue.
    if (uuid) {
      for (let i = 0; i < 3; i++) {
        await new Promise(r => setTimeout(r, 3000));
        try {
          const { data: report } = await axios.get(`https://urlscan.io/api/v1/result/${uuid}/`, { timeout: 8000 });
          if (report?.screenshot) {
            const update = {
              'indicators.urlscan.status': 'done',
              'indicators.urlscan.screenshot': report.screenshot,
              'indicators.urlscan.reportUrl': `https://urlscan.io/result/${uuid}/`,
            };
            await ScanResult.findByIdAndUpdate(scanId, update).lean();
            return { status: 'done', screenshot: report.screenshot, reportUrl: `https://urlscan.io/result/${uuid}/` };
          }
        } catch (e) {
          // continue polling
        }
      }
    }
    return { status: 'pending', task };
  } catch (e) {
    return { status: 'error' };
  }
}
