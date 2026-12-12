import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MediaTile } from './MediaTile';
import { prefersReducedMotion } from '../lib/useSmoothScroll';

gsap.registerPlugin(ScrollTrigger);

/**
 * Section gallery: an animated collage with clean edges.
 *  - Rows of three photos side by side (two on phones), each shown whole at its own shape.
 *  - Every other block on wide screens is a feature: one large photo with two stacked beside it,
 *    alternating sides. The block is sized from the three photos' own shapes, so nothing is cropped.
 *  - Photos rise and fade in as they scroll into view.
 */

/** Sizes the editor offers. Full width gets a row of its own; the others flow through the collage. */
export const TILE_SIZES = { s: 'flow', m: 'flow', l: 'flow', xl: 'flow', full: 'row' };
export const TILE_SIZE_LABELS = { auto: 'Auto', s: 'Small', m: 'Medium', l: 'Large', xl: 'Extra large', full: 'Full width' };

const ratioOf = (item) => Math.min(4, Math.max(0.4, Number(item.ratio) || 1.5));
const isWide = (item) => ratioOf(item) >= 1.15;

const buildBlocks = (items, width, gap, screen) => {
  const wide = width >= 800;
  const perRow = width < 600 ? 2 : 3;
  const rowCap = Math.min(screen * (wide ? 0.72 : 0.6), width * (wide ? 0.5 : 0.9));
  const queue = [...items];
  const blocks = [];
  let side = 'left';
  let rowsSinceFeature = 0;

  while (queue.length) {
    const first = queue[0];
    if (TILE_SIZES[first.size] === 'row') {
      queue.shift();
      const r = ratioOf(first);
      blocks.push({ kind: 'row', items: [{ item: first, r }], h: Math.min(width / r, screen * 0.85) });
      continue;
    }
    // A feature block needs three wide photos among the next few, so nothing is squeezed.
    if (wide && rowsSinceFeature >= 1) {
      const picks = [];
      for (let k = 0; k < Math.min(queue.length, 8) && picks.length < 3; k += 1) {
        if (isWide(queue[k]) && TILE_SIZES[queue[k].size] !== 'row') picks.push(k);
      }
      if (picks.length === 3) {
        // Exact geometry: big photo at height H, the two small ones stacked in a column of width wr.
        // Solving rb*H + gap + wr = width with wr*(1/s1 + 1/s2) + gap = H keeps every photo uncropped.
        const [big, s1, s2] = picks.map((k) => queue[k]);
        const rb = ratioOf(big);
        const k = 1 / (1 / ratioOf(s1) + 1 / ratioOf(s2));
        const h = (width - gap + gap * k) / (rb + k);
        if (h <= screen * 0.9) {
          picks.slice().reverse().forEach((i) => queue.splice(i, 1));
          const wr = (h - gap) * k;
          blocks.push({ kind: 'feature', side, big, smalls: [s1, s2], h, wb: rb * h, wr, hs: [wr / ratioOf(s1), wr / ratioOf(s2)] });
          side = side === 'left' ? 'right' : 'left';
          rowsSinceFeature = 0;
          continue;
        }
      }
    }
    const row = [];
    while (queue.length && row.length < perRow && TILE_SIZES[queue[0].size] !== 'row') row.push(queue.shift());
    const sum = row.reduce((s, it) => s + ratioOf(it), 0);
    const h = Math.min((width - gap * (row.length - 1)) / sum, rowCap);
    blocks.push({ kind: 'row', items: row.map((item) => ({ item, r: ratioOf(item) })), h });
    rowsSinceFeature += 1;
  }
  return blocks;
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

const useScreenHeight = () => {
  const [h, setH] = useState(() => (typeof window === 'undefined' ? 900 : window.innerHeight));
  useLayoutEffect(() => {
    const on = () => setH(window.innerHeight);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return h;
};

/** Scroll motion: tiles rise and fade in as they arrive. (No drift or zoom inside frames, which would crop the photos.) */
const useCollageMotion = (ref, blocks) => {
  useLayoutEffect(() => {
    const scope = ref.current;
    if (!scope || !blocks.length || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const tiles = gsap.utils.toArray('.col__tile', scope);
      gsap.set(tiles, { opacity: 0, y: 48, scale: 0.97 });
      ScrollTrigger.batch(tiles, {
        start: 'top 94%',
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'expo.out', stagger: 0.09, overwrite: true }),
      });
    }, scope);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [ref, blocks]);
};

export const StaggerGallery = ({ items, tone, onOpen }) => {
  const ref = useRef(null);
  const width = useWidth(ref);
  const screen = useScreenHeight();
  const gap = width < 600 ? 6 : 12;
  const blocks = useMemo(() => (width ? buildBlocks(items, width, gap, screen) : []), [items, width, gap, screen]);
  useCollageMotion(ref, blocks);

  const tile = (item, extra, style, exact = true) => (
    <MediaTile key={item.id} item={item} tone={tone} onOpen={onOpen} exact={exact} reveal={false}
      className={`just__item col__tile ${extra}`} style={style} />
  );

  return (
    <div className="col" ref={ref} style={{ '--gap': `${gap}px` }}>
      {blocks.map((block, i) => (block.kind === 'feature' ? (
        <div key={`f${i}-${block.big.id}`} className={`col__feature col__feature--${block.side}`}>
          {tile(block.big, 'col__big', { width: block.wb, flex: `0 0 ${block.wb}px` })}
          <div className="col__stack" style={{ width: block.wr, flex: `0 0 ${block.wr}px` }}>
            {block.smalls.map((s, j) => tile(s, 'col__small', { width: block.wr }))}
          </div>
        </div>
      ) : (
        <div key={`r${i}-${block.items[0].item.id}`} className="col__row">
          {block.items.map(({ item, r }) => tile(item, '', { width: block.h * r, flex: `0 1 ${block.h * r}px` }))}
        </div>
      )))}
    </div>
  );
};
