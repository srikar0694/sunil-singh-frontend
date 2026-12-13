// GET /api/registrations -> [{ eventId, eventTitle, name, phone, email, message, submittedAt }]   (admin only)
import { getObjectText, listKeys, privateBucket, requireAuth, route } from './_lib/server.js';

const MAX = 1000;

export default route(['GET'], async (_body, req) => {
  requireAuth(req);
  const bucket = privateBucket();
  const keys = (await listKeys('registrations/', bucket)).slice(-MAX);
  const entries = [];
  // a few at a time, so a long list does not open hundreds of connections at once
  for (let i = 0; i < keys.length; i += 20) {
    const batch = await Promise.all(keys.slice(i, i + 20).map((k) => getObjectText(k, bucket).then(JSON.parse).catch(() => null)));
    entries.push(...batch.filter(Boolean));
  }
  return entries.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
});
