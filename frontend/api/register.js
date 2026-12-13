// POST /api/register { eventId, eventTitle, name, phone, email, message } -> { ok }
// Public: anyone on the site can join an event. Saved to the private bucket, one file per registration.
import { randomUUID } from 'node:crypto';
import { HttpError, privateBucket, putObject, route } from './_lib/server.js';

const line = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const text = (v, max) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max);

export default route(['POST'], async (body) => {
  // Hidden field that people never see; form-filling bots do. Pretend it worked.
  if (body.website) return { ok: true };
  const eventId = String(body.eventId || '');
  if (!/^[a-z0-9-]{1,60}$/i.test(eventId)) throw new HttpError(400, 'This event could not be found.');
  const entry = {
    eventId,
    eventTitle: line(body.eventTitle, 120),
    name: line(body.name, 80),
    phone: line(body.phone, 30),
    email: line(body.email, 120),
    message: text(body.message, 600),
    submittedAt: new Date().toISOString(),
  };
  if (entry.name.length < 2) throw new HttpError(400, 'Please enter your name.');
  const digits = entry.phone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) throw new HttpError(400, 'Please enter a valid phone number.');
  if (entry.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email)) throw new HttpError(400, 'Please enter a valid email address.');
  const key = `registrations/${eventId}/${entry.submittedAt.replace(/[:.]/g, '-')}-${randomUUID().slice(0, 8)}.json`;
  await putObject(key, JSON.stringify(entry), 'application/json', 'no-store', privateBucket());
  return { ok: true };
});
