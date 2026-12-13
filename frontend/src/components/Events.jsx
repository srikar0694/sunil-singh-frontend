import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { formatRange, sortEvents } from '../lib/defaults';
import { placeholderArt } from '../lib/placeholder';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DateBlock = ({ iso, soon }) => {
  if (!iso) return <span className="ev-date ev-date--soon" aria-hidden="true"><b>{soon}</b></span>;
  const [, m, d] = iso.split('-').map(Number);
  return (
    <span className="ev-date" aria-hidden="true">
      <b>{d}</b>
      <i>{MONTHS[m - 1]}</i>
    </span>
  );
};

/** Every event has its own page with the full details and the Join form. */
const EventLink = ({ event, labels }) => (
  <Link className="link-arrow" to={`/events/${event.id}`}>
    {labels.eventsMore} <span aria-hidden="true">→</span>
  </Link>
);

/** Ongoing events as large highlighted cards, upcoming ones as a dated list. Past events are hidden. */
export const Events = ({ events, labels }) => {
  const { live, next } = useMemo(() => sortEvents(events), [events]);
  if (!live.length && !next.length) return null;

  return (
    <section className="events" id="events">
      <div className="events__head" data-rise>
        <p className="eyebrow">{labels.eventsEyebrow}</p>
        <h2>{labels.eventsTitle}<br /><em>{labels.eventsTitleAccent}</em></h2>
      </div>

      {live.map((e) => (
        <article key={e.id} className="ev-live" data-rise>
          <div className="ev-live__media">
            <img src={e.image || placeholderArt(e.id, 'dawn', 1.5)} alt="" loading="lazy" />
          </div>
          <div className="ev-live__body">
            <span className="ev-badge"><i aria-hidden="true" />{labels.eventsLive}</span>
            <h3><Link to={`/events/${e.id}`}>{e.title}</Link></h3>
            <p className="ev-meta">
              {e.start ? formatRange(e.start, e.end) : labels.eventsTBA}
              {e.time && <> · {e.time}</>}
              {e.location && <> · {e.location}</>}
            </p>
            {e.description && <p className="ev-desc">{e.description}</p>}
            <EventLink event={e} labels={labels} />
          </div>
        </article>
      ))}

      {next.length > 0 && (
        <div className="ev-next">
          <p className="ev-next__label" data-rise>{labels.eventsUpcoming}</p>
          <ol>
            {next.map((e) => (
              <li key={e.id} data-rise>
                <DateBlock iso={e.start} soon={labels.eventsSoon} />
                <div className="ev-next__body">
                  <h3><Link to={`/events/${e.id}`}>{e.title}</Link></h3>
                  <p className="ev-meta">
                    {e.start ? formatRange(e.start, e.end) : labels.eventsTBA}
                    {e.time && <> · {e.time}</>}
                    {e.location && <> · {e.location}</>}
                  </p>
                  {e.description && <p className="ev-desc">{e.description}</p>}
                </div>
                {e.image && <Link to={`/events/${e.id}`} className="ev-next__img" tabIndex={-1} aria-hidden="true"><img src={e.image} alt="" loading="lazy" /></Link>}
                <EventLink event={e} labels={labels} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
};
