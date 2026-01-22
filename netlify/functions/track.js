const { getStore, connectLambda } = require("@netlify/blobs");

const STORE_NAME = "vh-click-stats";
const INDEX_KEY = "__index__";
const makeKey = (label) => `svc:${encodeURIComponent(label)}`;

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST,OPTIONS",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") return { statusCode: 200, headers, body: "" };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers, body: JSON.stringify({ ok: false }) };

  let body;
  try { body = JSON.parse(event.body || "{}"); }
  catch { return { statusCode: 400, headers, body: JSON.stringify({ ok: false, reason: "bad json" }) }; }

  const label = String(body.label || "").trim().slice(0, 120);
  const href  = String(body.href  || "").trim().slice(0, 500);

  if (!label || !href || href === "#") {
    return { statusCode: 400, headers, body: JSON.stringify({ ok: false, reason: "missing label/href" }) };
  }

  const isHtml = href.endsWith(".html") || href.includes(".html");
  const isZalo = href.includes("zalo.me/");
  const isTele = href.includes("t.me/");
  if (!(isHtml || isZalo || isTele)) {
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true, skipped: true }) };
  }

  connectLambda(event);
  const store = getStore(STORE_NAME);

  const key = makeKey(label);

  let record = null;
  const raw = await store.get(key);
  if (raw) { try { record = JSON.parse(raw); } catch {} }
  if (!record) record = { label, href, count: 0, createdAt: Date.now(), updatedAt: Date.now() };

  record.count = (Number(record.count) || 0) + 1;
  record.href = href;
  record.updatedAt = Date.now();

  await store.set(key, JSON.stringify(record));

  let index = [];
  const idxRaw = await store.get(INDEX_KEY);
  if (idxRaw) { try { index = JSON.parse(idxRaw) || []; } catch { index = []; } }
  if (!index.includes(key)) {
    index.push(key);
    await store.set(INDEX_KEY, JSON.stringify(index));
  }

  return { statusCode: 200, headers, body: JSON.stringify({ ok: true, label, href, count: record.count }) };
};
