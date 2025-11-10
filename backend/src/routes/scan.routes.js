import express from 'express';
import ScanResult from '../models/ScanResult.js';
import { normalizeUrl, extractDomain } from '../utils/normalize.js';
import { scoreIndicators } from '../utils/heuristics.js';
import { cacheGet, cacheSet } from '../utils/cache.js';
import { rateLimiter } from '../utils/rateLimit.js';
import { gsbCheck } from '../services/gsb.service.js';
import { vtLookupOrScan } from '../services/virustotal.service.js';
import { urlscanSubmitAndMaybePoll } from '../services/urlscan.service.js';
import { whoisLookup } from '../services/whois.service.js';
import { dnsResolve } from '../services/dns.service.js';
import { sslInfo } from '../services/ssl.service.js';
import { contentHeuristics } from '../services/content.service.js';

const router = express.Router();

router.post('/scan', rateLimiter, async (req, res, next) => {
  try {
    const { url, submitted_by } = req.body || {};
    if (!url) {
      res.status(400);
      throw new Error('url is required');
    }
    const normalized = normalizeUrl(url);

    // Memory cache quick path
    const cacheKey = `scan:${normalized}`;
    const cached = cacheGet(cacheKey);
    if (cached) return res.json({ cached: true, ...cached });

    // DB cache within TTL
    const ttlMs = Number(process.env.CACHE_TTL_SECONDS || 21600) * 1000;
    const since = new Date(Date.now() - ttlMs);
    const existing = await ScanResult.findOne({ normalized_url: normalized, updatedAt: { $gt: since } }).lean();
    if (existing) {
      cacheSet(cacheKey, existing);
      return res.json({ cached: true, ...existing });
    }

    // Create a doc early so we can update async parts later
    const doc = await ScanResult.create({ url, normalized_url: normalized, submitted_by, indicators: {} });

    // Parallel external lookups (best-effort, with graceful failures)
    const domain = extractDomain(normalized);

    const [gsb, vt, urlscanKick, whois, dns, ssl, content] = await Promise.all([
      gsbCheck(normalized).catch(() => ({ matches: [] })),
      vtLookupOrScan(normalized).catch(() => ({ engines_malicious: 0, engines_total: 0 })),
      urlscanSubmitAndMaybePoll(doc._id.toString(), normalized).catch(() => ({ status: 'error' })),
      whoisLookup(domain).catch(() => ({})),
      dnsResolve(domain).catch(() => ({ ips: [] })),
      sslInfo(domain).catch(() => ({})),
      contentHeuristics(normalized).catch(() => ({})),
    ]);

    const indicators = {
      vt: vt,
      gsb: { matches: gsb?.matches || [] },
      urlscan: urlscanKick,
      whois: whois,
      dns: dns,
      ssl: ssl,
      redirects: { count: undefined, chain: [] },
      content: content,
    };

    const { verdict, confidence, reasons } = scoreIndicators(indicators);

    const updated = await ScanResult.findByIdAndUpdate(
      doc._id,
      {
        verdict,
        confidence,
        indicators,
        screenshot_url: indicators?.urlscan?.screenshot,
        raw_external_responses: undefined, // optional: store raw; omit for now to stay light
        cache_ttl: new Date(Date.now() + ttlMs),
      },
      { new: true }
    ).lean();

    cacheSet(cacheKey, updated);

    return res.json({ ...updated, reasons });
  } catch (err) {
    next(err);
  }
});

router.get('/scan/:id', async (req, res, next) => {
  try {
    const doc = await ScanResult.findById(req.params.id).lean();
    if (!doc) {
      res.status(404);
      throw new Error('Scan not found');
    }
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.get('/history', async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10), 1), 50);
    const skip = (page - 1) * limit;
    const q = {};
    if (req.query.user) q.submitted_by = req.query.user;

    const [items, total] = await Promise.all([
      ScanResult.find(q).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      ScanResult.countDocuments(q),
    ]);

    res.json({ page, limit, total, items });
  } catch (err) {
    next(err);
  }
});

export default router;
