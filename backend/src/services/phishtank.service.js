import axios from 'axios';

export async function phishtankCheck(url) {
  const appKey = process.env.PHISHTANK_APP_KEY; // optional
  const form = new URLSearchParams();
  form.append('url', url);
  form.append('format', 'json');
  if (appKey) form.append('app_key', appKey);

  try {
    const { data } = await axios.post('https://checkurl.phishtank.com/checkurl/', form.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      timeout: 8000,
    });
    const res = data?.results || data?.result || data;
    const matches = Boolean(res?.in_database && res?.valid && res?.verified && res?.phish_id);
    return { matched: matches, phish_id: res?.phish_id, verified: res?.verified };
  } catch (_) {
    return { matched: false };
  }
}
