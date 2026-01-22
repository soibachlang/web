export async function trackClick({ label, href }) {
  try {
    await fetch('/.netlify/functions/track', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ label, href })
    });
  } catch {
    // ignore
  }
}
