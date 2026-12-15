// Runs the existing api/*.js handlers (Vercel/Node style) on Netlify Functions.
module.exports = function adapt(handler) {
  return async (event) => {
    let body = event.body || "";
    if (event.isBase64Encoded && body) body = Buffer.from(body, "base64").toString("utf8");
    const headers = event.headers || {};
    const req = {
      method: event.httpMethod,
      headers: { ...headers, "x-forwarded-for": headers["x-nf-client-connection-ip"] || headers["x-forwarded-for"] || "" },
      query: event.queryStringParameters || {},
      body,
      socket: {}
    };
    const out = { statusCode: 200, headers: {}, body: "" };
    const res = {
      set statusCode(v) { out.statusCode = v; }, get statusCode() { return out.statusCode; },
      setHeader(k, v) { out.headers[k] = String(v); },
      end(b) { out.body = b == null ? "" : String(b); }
    };
    await handler(req, res);
    return out;
  };
};
