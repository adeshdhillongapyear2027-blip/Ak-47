// Tiny key-value store. On Netlify: Netlify Blobs (persistent). Locally/tests: in-memory.
let mem = new Map();
function onNetlify() { return !!globalThis.__wakeruBlobs; }
function store(name) {
  if (onNetlify()) {
    const { getStore } = require("@netlify/blobs");
    const s = getStore({ name, consistency: "strong" });
    return { get: k => s.get(k, { type: "json" }), set: (k, v) => s.setJSON(k, v) };
  }
  return {
    get: async k => (mem.has(name + "/" + k) ? JSON.parse(mem.get(name + "/" + k)) : null),
    set: async (k, v) => { mem.set(name + "/" + k, JSON.stringify(v)); }
  };
}
module.exports = { store, _reset: () => { mem = new Map(); } };
