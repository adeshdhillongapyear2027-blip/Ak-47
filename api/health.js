// GET /api/health — deployment check. Never reveals secrets.
module.exports = (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify({ ok: true, ai_configured: !!process.env.GEMINI_API_KEY, blobs: !!globalThis.__wakeruBlobs, node: process.version, model_override: !!process.env.GEMINI_MODEL, time: new Date().toISOString() }));
};
