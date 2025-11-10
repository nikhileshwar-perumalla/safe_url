// Placeholder content heuristics. Real implementation would fetch and analyze page content.
import axios from 'axios';

const SUSPICIOUS_WORDS = ['login', 'verify', 'account', 'password', 'update', 'invoice', 'urgent'];

export async function contentHeuristics(url) {
  try {
    const { data: html } = await axios.get(url, { timeout: 8000, maxContentLength: 500_000 });
    if (typeof html !== 'string') return {};
    const lowered = html.toLowerCase();
    const found = SUSPICIOUS_WORDS.filter(w => lowered.includes(w)).slice(0, 20);
    const externalResourceCount = (html.match(/https?:\/\/[^"'>]+/gi) || []).length;
    const hasObfuscatedJS = /eval\(|atob\(|setTimeout\(.+?\)/i.test(html);
    return { suspiciousKeywords: found, externalResourceCount, hasObfuscatedJS };
  } catch {
    return {};
  }
}
