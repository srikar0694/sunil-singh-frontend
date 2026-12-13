import { useMemo, useRef, useState } from 'react';
import { useContent } from '../lib/content';
import { useParallax } from '../lib/useParallax';
import { Chapter } from '../components/Chapter';
import { Lightbox } from '../components/Lightbox';
import { Footer } from '../components/Footer';

/** The full portfolio: every visible section, one after another. */
export const Portfolio = () => {
  const { content, labels } = useContent();
  const categories = useMemo(() => content.categories.filter((c) => !c.hidden), [content.categories]);
  const ref = useRef(null);
  const [viewer, setViewer] = useState(null);
  useParallax(ref, [content]);

  const open = (category, item) => {
    const items = category.items;
    setViewer({ items, tone: category.tone, index: Math.max(0, items.indexOf(item)) });
  };

  return (
    <main ref={ref} className="portfolio-page">
      <section className="portfolio-head">
        <p className="eyebrow" data-rise>{labels.portfolioEyebrow}</p>
        <h1 data-rise>{labels.portfolioTitle}<br /><em>{labels.portfolioTitleAccent}</em></h1>
        {labels.portfolioIntro?.trim() && <p className="portfolio-head__intro" data-rise>{labels.portfolioIntro}</p>}
      </section>

      <section className="chapters">
        {categories.map((c, i) => (
          <Chapter key={c.slug} category={c} index={i} onOpen={open} labels={labels} />
        ))}
      </section>

      <Footer />

      {viewer && (
        <Lightbox
          items={viewer.items}
          index={viewer.index}
          tone={viewer.tone}
          onClose={() => setViewer(null)}
          onIndex={(index) => setViewer((v) => ({ ...v, index }))}
        />
      )}
    </main>
  );
};
