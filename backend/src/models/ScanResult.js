import mongoose from 'mongoose';

const IndicatorSchema = new mongoose.Schema(
  {
    vt: {
      engines_malicious: { type: Number, default: 0 },
      engines_total: { type: Number, default: 0 },
      link: String,
    },
    gsb: {
      matches: { type: [String], default: [] },
    },
    // PhishTank indicator removed
    urlscan: {
      result: String,
      screenshot: String,
      task: String,
      reportUrl: String,
      status: { type: String, enum: ['pending', 'done', 'error'], default: 'pending' },
    },
    whois: {
      registrar: String,
      creationDate: Date,
      expirationDate: Date,
      daysOld: Number,
    },
    dns: {
      ips: { type: [String], default: [] },
      asn: String,
      country: String,
    },
    ssl: {
      valid: Boolean,
      issuer: String,
      validTo: Date,
    },
    redirects: {
      count: Number,
      chain: { type: [String], default: [] },
    },
    content: {
      suspiciousKeywords: { type: [String], default: [] },
      externalResourceCount: Number,
      hasObfuscatedJS: Boolean,
    },
  },
  { _id: false }
);

const ScanResultSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    normalized_url: { type: String, index: true },
    submitted_by: { type: String },
    timestamp: { type: Date, default: Date.now },
    verdict: { type: String, enum: ['safe', 'suspicious', 'malicious', 'unknown'], default: 'unknown' },
    confidence: { type: Number, default: 0 },
    indicators: { type: IndicatorSchema, default: () => ({}) },
    raw_external_responses: { type: Object },
    screenshot_url: { type: String },
    cache_ttl: { type: Date, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('ScanResult', ScanResultSchema);
