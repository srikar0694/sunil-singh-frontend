import { embedFor, fallbackTo, imageSrc, isExternal, posterFor, PROVIDER_NAMES } from '../lib/media';
import { useContent } from '../lib/content';

const PlayBadge = ({ label }) => (
  <span className="tile__badge" aria-hidden="true">
    <svg viewBox="0 0 24 24" width="14" height="14"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
    {label}
  </span>
);

/** One photo, video or linked post inside a parallax mask. */
export const MediaTile = ({ item, tone, onOpen, speed, reveal = true, exact = false, className = '', style }) => {
  const { labels } = useContent();
  // Never taller than 4:5, so phone-shaped frames do not read as screenshots on wide screens.
  // In the section galleries (exact) every photo keeps its true shape, so nothing is cropped.
  const ratio = exact ? Math.min(4, Math.max(0.4, item.ratio || 1.5)) : Math.max(0.8, item.ratio || 1.5);
  const open = () => onOpen?.(item);
  const external = isExternal(item);
  // Crops centre on the faces when we know where they are.
  const fit = item.focus ? { objectPosition: item.focus } : undefined;

  let media;
  if (item.type === 'video' && item.src) {
    media = (
      <video
        data-inner
        style={fit}
        src={item.src}
        poster={item.poster || undefined}
        muted
        loop
        playsInline
        preload="metadata"
        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
        onMouseLeave={(e) => e.currentTarget.pause()}
      />
    );
  } else if (external) {
    const poster = posterFor(item);
    const embed = item.type === 'instagram' ? embedFor(item) : null;
    if (poster) {
      media = <img data-inner style={fit} src={poster} alt={item.caption || ''} loading="lazy" onError={fallbackTo(item.id, tone, ratio)} />;
    } else if (embed) {
      media = <iframe className="tile__embed" src={embed} title={item.caption || 'Instagram post'} loading="lazy" tabIndex={-1} scrolling="no" />;
    } else {
      media = <img data-inner src={imageSrc({ id: item.id, ratio, type: 'image' }, tone)} alt="" loading="lazy" />;
    }
  } else {
    media = <img data-inner style={fit} src={imageSrc(item, tone)} alt={item.caption || ''} loading="lazy" />;
  }

  const badge = item.type === 'video' ? 'Video' : item.type === 'instagram' ? 'Reel' : external ? PROVIDER_NAMES[item.type] : null;

  return (
    <figure className={`tile ${className}`} data-speed={speed} style={style}>
      <button
        type="button"
        className="tile__frame"
        style={{ aspectRatio: ratio }}
        data-reveal={reveal ? '' : undefined}
        onClick={open}
        aria-label={`Open ${item.caption || 'image'}`}
        data-cursor={external || item.type === 'video' ? 'Play' : 'View'}
      >
        {media}
        {badge && <PlayBadge label={badge} />}
        {item.type === 'image' && !item.src && <span className="tile__soon">{labels.photoSoon}</span>}
      </button>
      {item.caption && <figcaption className="tile__caption">{item.caption}</figcaption>}
    </figure>
  );
};
