'use client';

import Image from 'next/image';
import { useState } from 'react';

const views = { front: 'Frente', side: 'Lateral', back: 'Verso' } as const;
type View = keyof typeof views;

export default function ProductViews() {
  const [current, setCurrent] = useState<View>('front');
  return <figure className="titanium-sculpture">
    <div className="titanium-medium">
      <Image src={'/product/' + current + '.webp'} alt={views[current] + ' da escultura de titânio'}
        fill sizes="(max-width: 760px) 100vw, 82vw" />
    </div>
    <figcaption className="titanium-controls">
      {Object.entries(views).map(([view, label]) =>
        <button type="button" key={view} aria-pressed={view === current} onClick={() => setCurrent(view as View)}>
          {label}
        </button>)}
    </figcaption>
  </figure>;
}
