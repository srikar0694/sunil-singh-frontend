import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useContent } from '../lib/content';
import { fill, formatRange, today } from '../lib/defaults';
import { placeholderArt } from '../lib/placeholder';
import { submitRegistration } from '../lib/api';
import { RichText } from '../components/RichText';
import { Footer } from '../components/Footer';

const statusOf = (ev) => {
  if (!ev.start) return 'upcoming';
  const t = today();
  if ((ev.end || ev.start) < t) return 'ended';
  return ev.start <= t ? 'live' : 'upcoming';
};

/** Join form in a dialog: name, phone, email and a short message. */
const JoinForm = ({ event, labels, onClose }) => {
  const [state, setState] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');
  const [sentName, setSentName] = useState('');
  const first = useRef(null);

  useEffect(() => {
    window.__lenis?.stop();
    first.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => { window.__lenis?.start(); window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const entry = Object.fromEntries(f.entries());
    setError('');
    setState('sending');
    try {
      await submitRegistration({ ...entry, eventId: event.id, eventTitle: event.title });
      setSentName(String(entry.name || '').trim().split(/\s+/)[0]);
      setState('sent');
    } catch (err) {
      setError(err.message);
      setState('idle');
    }
  };

  return (
    <div className="join" role="dialog" aria-modal="true" aria-labelledby="join-title" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="join__card">
        <button type="button" className="join__close" onClick={onClose} aria-label="Close">✕</button>
        {state === 'sent' ? (
          <div className="join__done">
            <p className="eyebrow">{event.title}</p>
            <h2 id="join-title">✓</h2>
            <p>{fill(labels.joinThanks, { name: sentName })}</p>
            <button type="button" className="btn" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate={false}>
            <p className="eyebrow">{event.start ? formatRange(event.start, event.end) : labels.eventsTBA}</p>
            <h2 id="join-title">{fill(labels.joinTitle, { event: event.title })}</h2>
            <p className="join__intro">{labels.joinIntro}</p>
            <label className="join__field"><span>{labels.joinName} *</span>
              <input ref={first} name="name" required minLength={2} maxLength={80} autoComplete="name" />
            </label>
            <label className="join__field"><span>{labels.joinPhone} *</span>
              <input name="phone" type="tel" required inputMode="tel" maxLength={30} autoComplete="tel" pattern="[0-9+()\-\s]{7,30}" />
            </label>
            <label className="join__field"><span>{labels.joinEmail}</span>
              <input name="email" type="email" maxLength={120} autoComplete="email" />
            </label>
            <label className="join__field"><span>{labels.joinMessage}</span>
              <textarea name="message" rows={3} maxLength={600} />
            </label>
            {/* hidden from people; catches form-filling bots */}
            <input className="join__trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {error && <p className="join__error" role="alert">{error}</p>}
            <button type="submit" className="btn join__send" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : labels.joinSend}</button>
            <p className="join__privacy">{labels.joinPrivacy}</p>
          </form>
        )}
      </div>
    </div>
  );
};

export const EventPage = () => {
  const { id } = useParams();
  const { content, labels } = useContent();
  const [joining, setJoining] = useState(false);
  const ev = content.events.find((e) => e.id === id && !e.hidden);

  if (!ev) {
    return (
      <main className="notfound">
        <h1>Nothing here yet.</h1>
        <Link to="/#events" className="link-arrow">{labels.eventsBack} <span>→</span></Link>
      </main>
    );
  }

  const status = statusOf(ev);
  const when = ev.start ? formatRange(ev.start, ev.end) : labels.eventsTBA;

  return (
    <main className="event-page">
      <section className="event-hero">
        <div className="event-hero__bg"><img src={ev.image || placeholderArt(ev.id, 'dawn', 1.6)} alt="" /></div>
        <div className="event-hero__inner">
          <Link to="/#events" className="cat-hero__group">← {labels.eventsBack}</Link>
          <p className="eyebrow">
            {status === 'live' ? labels.eventsLive : status === 'ended' ? labels.eventsEnded : labels.eventsUpcoming}
          </p>
          <h1 className="event-hero__title">{ev.title}</h1>
          <p className="event-hero__meta">
            {when}{ev.time && <> · {ev.time}</>}{ev.location && <> · {ev.location}</>}
          </p>
        </div>
      </section>

      <section className="event-body">
        <div className="event-body__main">
          {ev.description && <p className="event-lead">{ev.description}</p>}
          {ev.details?.trim() && <div className="event-details"><RichText text={ev.details} /></div>}
        </div>
        <aside className="event-card">
          <dl>
            <div><dt>{labels.eventsWhen}</dt><dd>{when}</dd></div>
            {ev.time && <div><dt>{labels.eventsTime}</dt><dd>{ev.time}</dd></div>}
            {ev.location && <div><dt>{labels.eventsWhere}</dt><dd>{ev.location}</dd></div>}
          </dl>
          {status === 'ended'
            ? <p className="event-card__ended">{labels.eventsEnded}</p>
            : <button type="button" className="btn event-card__join" onClick={() => setJoining(true)}>{labels.eventsJoin}</button>}
          {ev.link && (
            <a className="link-arrow" href={ev.link} target="_blank" rel="noreferrer">
              {ev.linkLabel && ev.linkLabel !== 'Register' ? ev.linkLabel : labels.eventsDetails} <span aria-hidden="true">↗</span>
            </a>
          )}
        </aside>
      </section>

      <Footer />
      {joining && <JoinForm event={ev} labels={labels} onClose={() => setJoining(false)} />}
    </main>
  );
};
