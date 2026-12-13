import { useNavigate } from 'react-router-dom';
import { posterFor } from '../lib/media';
import { fitStyle } from '../lib/defaults';
import { MediaTile } from './MediaTile';

/** One section of the portfolio: title, description, a main photo and a row of thumbnails. */
export const Chapter = ({ category, index, onOpen, labels }) => {
  const navigate = useNavigate();
  const images = category.items.filter((i) => i.type === 'image' || i.type === 'video' || posterFor(i));
  const cover = images.find((i) => i.id === category.cover) || images[0] || category.items[0];
  const extras = category.items.filter((i) => i !== cover).slice(0, 6);
  const flip = index % 2 === 1;

  return (
    <article className={`chapter ${flip ? 'chapter--flip' : ''}`}>
      <div className="chapter__text">
        <p className="eyebrow" data-rise>{category.kicker}</p>
        <h3 data-rise style={fitStyle(category.title)}>{category.title}</h3>
        <p className="chapter__desc" data-rise>{category.description}</p>
        <button type="button" className="link-arrow" data-rise onClick={() => navigate(`/work/${category.slug}`)}>
          {labels.viewCollection} <span aria-hidden="true">→</span>
        </button>
      </div>
      {cover && (
        <MediaTile item={{ ...cover, ratio: 1.25 }} tone={category.tone} onOpen={() => onOpen(category, cover)} className="chapter__main" />
      )}
      <div className="chapter__scatter">
        {extras.map((item, i) => (
          <MediaTile
            key={item.id}
            item={item}
            tone={category.tone}
            onOpen={() => onOpen(category, item)}
            className={`chapter__thumb chapter__thumb--${i}`}
          />
        ))}
      </div>
    </article>
  );
};
