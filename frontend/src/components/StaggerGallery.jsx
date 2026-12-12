import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MediaTile } from './MediaTile';

/**
 * Section gallery: justified rows, the way photo libraries lay out a grid of mixed shapes.
 * Every photo in a row has the same height, rows line up edge to edge, and each photo keeps
 * its own shape (nothing is cropped). Rows are kept close to a target height, so a screen
 * holds many photos at once and no single row balloons.
 */

/** Sizes the editor offers. Small/Medium/Auto sit in the rows; Large, Extra large and Full width get a row of their own. */
export const TILE_SIZES = { s: 'row-item', m: 'row-item', l: 0.6, xl: 0.75, full: 0.9 };
export const TILE_SIZE_LABELS = { auto: 'Auto', s: 'Small', m: 'Medium', l: 'Large', xl: 'Extra large', full: 'Full width' };

const ratioOf = (item) => Math.min(4, Math.max(0.4, Number(item.ratio) || 1.5));

const targetHeight = (width) => {
  if (width >= 1500) return 300;
  if (width >= 1100) return 250;
  if (width >= 800) return 210;
  if (width >= 500) return 160;
  return 125;
};

/** Greedy justified layout: close each row when its height gets as near the target as it can. */
const layoutRows = (items, width, gap, target = targetHeight(width)) => {
  const screen = typeof window === 'undefined' ? 900 : window.innerHeight;
  const rows = [];
  let row = [];
  const heightOf = (list) => (width - gap * (list.length - 1)) / list.reduce((sum, x) => sum + x.r, 0);
  const flush = (unfinished) => {
    if (!row.length) return;
    const h = heightOf(row);
    // A row that ends early (last row, or one cut short by a featured photo) keeps the target height instead of stretching.
    rows.push({ items: row, h: unfinished && h > target * 1.2 ? target : h });
    row = [];
  };
  for (const item of items) {
    const r = ratioOf(item);
    const feature = typeof TILE_SIZES[item.size] === 'number' ? TILE_SIZES[item.size] : 0;
    if (feature) {
      flush(true);
      rows.push({ items: [{ item, r }], h: Math.min(width / r, screen * feature), feature: true });
      continue;
    }
    const before = row.length ? heightOf(row) : Infinity;
    row.push({ item, r });
    const after = heightOf(row);
    if (after <= target) {
      // Keep whichever ending lands closer to the target height.
      if (row.length > 1 && Math.abs(before - target) < Math.abs(after - target)) {
        row.pop();
        flush(false);
        row = [{ item, r }];
      } else {
        flush(false);
      }
    }
  }
  flush(true);
  return rows;
};

const heightOfLayout = (rows, gap) => rows.reduce((sum, row) => sum + row.h, 0) + gap * Math.max(0, rows.length - 1);

/**
 * On computers the whole section should fit one screen: try smaller and smaller row heights until
 * every row fits the space under the menu bar. Very large sections stop at a minimum thumbnail size
 * and scroll a little. Phones keep their usual row height.
 */
const fitRows = (items, width, gap, screenHeight) => {
  const usual = targetHeight(width);
  if (width < 800) return layoutRows(items, width, gap, usual);
  const room = screenHeight - 96; // menu bar plus a little air
  const smallest = 90;
  for (let t = usual; t >= smallest; t -= 4) {
    const rows = layoutRows(items, width, gap, t);
    if (heightOfLayout(rows, gap) <= room) return rows;
  }
  return layoutRows(items, width, gap, smallest);
};

const useScreenHeight = () => {
  const [h, setH] = useState(() => (typeof window === 'undefined' ? 900 : window.innerHeight));
  useLayoutEffect(() => {
    const on = () => setH(window.innerHeight);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return h;
};

const useWidth = (ref) => {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
};

export const StaggerGallery = ({ items, tone, onOpen }) => {
  const ref = useRef(null);
  const width = useWidth(ref);
  const screenHeight = useScreenHeight();
  const gap = width < 600 ? 6 : 8;
  const rows = useMemo(() => (width ? fitRows(items, width, gap, screenHeight) : []), [items, width, gap, screenHeight]);

  return (
    <div className="just" ref={ref} style={{ '--gap': `${gap}px` }}>
      {rows.map((row, i) => (
        <div className={`just__row ${row.feature ? 'just__row--feature' : ''}`} key={`${i}-${row.items[0].item.id}`}>
          {row.items.map(({ item, r }) => (
            <MediaTile
              key={item.id}
              item={item}
              tone={tone}
              onOpen={onOpen}
              exact
              reveal={false}
              className="just__item"
              style={{ width: `${row.h * r}px`, flex: `0 1 ${row.h * r}px` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
