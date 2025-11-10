import axios from 'axios';

function vtHeaders() {
  const key = process.env.VT_API_KEY;
  if (!key) return null;
  return { 'x-apikey': key };
}

function urlToId(url) {
  return Buffer.from(url).toString('base64').replace(/=+$/, '');
}

export async function vtLookupOrScan(url) {
  const headers = vtHeaders();
  if (!headers) return { engines_malicious: 0, engines_total: 0 };
  const id = urlToId(url);
  try {
    const { data } = await axios.get(`https://www.virustotal.com/api/v3/urls/${id}`,{ headers, timeout: 8000 });
    return vtToIndicators(data);
  } catch (e) {
    // If not found, submit
    if (e.response && e.response.status === 404) {
      const form = new URLSearchParams();
      form.append('url', url);
      const { data: sub } = await axios.post('https://www.virustotal.com/api/v3/urls', form, { headers, timeout: 8000 });
      const analysisId = sub.data?.id;
      if (analysisId) {
        const { data: analysis } = await axios.get(`https://www.virustotal.com/api/v3/analyses/${analysisId}`, { headers, timeout: 8000 });
        return vtAnalysisToIndicators(analysis);
      }
    }
    return { engines_malicious: 0, engines_total: 0 };
  }
}

function vtToIndicators(resp) {
  const attr = resp?.data?.attributes;
  const stats = attr?.last_analysis_stats || {};
  const malicious = Number(stats.malicious || 0) + Number(stats.suspicious || 0);
  const total = Object.values(stats).reduce((a, b) => a + Number(b || 0), 0) || 0;
  const link = resp?.data?.links?.self?.replace('/urls/', '/gui/url/');
  return { engines_malicious: malicious, engines_total: total, link };
}

function vtAnalysisToIndicators(resp) {
  const stats = resp?.data?.attributes?.stats || {};
  const malicious = Number(stats.malicious || 0) + Number(stats.suspicious || 0);
  const total = Object.values(stats).reduce((a, b) => a + Number(b || 0), 0) || 0;
  return { engines_malicious: malicious, engines_total: total };
}
