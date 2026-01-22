const { getStore, connectLambda } = require("@netlify/blobs");

const STORE_NAME = "vh-click-stats";
const INDEX_KEY = "__index__";

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json",
  };

  connectLambda(event);
  const store = getStore(STORE_NAME);

  let keys = [];
  const idxRaw = await store.get(INDEX_KEY);
  if (idxRaw) { try { keys = JSON.parse(idxRaw) || []; } catch { keys = []; } }

  const items = [];
  for (const key of keys) {
    const raw = await store.get(key);
    if (!raw) continue;
    try { items.push(JSON.parse(raw)); } catch {}
  }

  items.sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0));

  return { statusCode: 200, headers, body: JSON.stringify(items) };
};
