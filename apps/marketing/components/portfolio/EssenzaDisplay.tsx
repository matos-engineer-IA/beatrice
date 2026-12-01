'use client';

import { useEffect, useRef } from 'react';
import { makeBottleDisplay } from '../../../../packages/interactive-engine/effects/object-momentum/display';
import styles from './portfolio.module.css';

const products = ['Sabonete líquido', 'Loção corporal', 'Gel de banho'];

export default function EssenzaDisplay({ active }: { active: boolean }) {
  const frame = useRef(0);
  const previous = useRef(0);
  const engine = useRef<ReturnType<typeof makeBottleDisplay>>();
  if (!engine.current) engine.current = makeBottleDisplay();
  const shelf = useRef<HTMLDivElement>(null);
  const drag = useRef<{ index: number; start: number; x: number; time: number; speed: number }>();

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const system = engine.current;
  function draw() {
    for (const [index, bottle] of system.bottles.entries()) {
      const item = shelf.current?.children[index] as HTMLElement | undefined;
      if (item) {
        item.style.left = bottle.x * 100 + '%';
        item.style.setProperty('--tilt', bottle.tilt + 'deg');
      }
    }
  }
  function wake() {
    if (frame.current) return;
    frame.current = requestAnimationFrame(time => {
      frame.current = 0;
      const elapsed = previous.current ? Math.min(0.04, (time - previous.current) / 1000) : 1 / 60;
      previous.current = time;
      const running = system.tick(elapsed);
      draw();
      if (running && !document.hidden) wake();
      else previous.current = 0;
    });
  }

  function canMove() { return active && !matchMedia('(prefers-reduced-motion: reduce)').matches; }

  return <div ref={shelf} className={styles.shelf} aria-label="Coleção Essenza">
    {products.map((product, index) =>
      <button type="button" key={product} className={styles.bottle} data-pack={index}
        disabled={!active} aria-label={product}
        style={{ left: [22, 50, 78][index] + '%' }}
        onClick={event => {
          if (event.detail === 0 && canMove()) {
            system.release(index, index === 2 ? -1.1 : 1.1);
            wake();
          }
        }}
        onPointerDown={event => {
          if (!canMove() || !event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { index, start: event.clientX, x: event.clientX, time: event.timeStamp, speed: 0 };
          system.press(index);
        }}
        onPointerMove={event => {
          const current = drag.current;
          const area = shelf.current?.getBoundingClientRect();
          if (!current || current.index !== index || !area) return;
          current.speed = (event.clientX - current.x) / area.width / Math.max(.012, (event.timeStamp - current.time) / 1000);
          current.x = event.clientX;
          current.time = event.timeStamp;
          if (Math.abs(event.clientX - current.start) > 5) system.drag(index, (event.clientX - area.left) / area.width);
          wake();
        }}
        onPointerUp={event => {
          const current = drag.current;
          if (!current) return;
          drag.current = undefined;
          const tap = Math.abs(event.clientX - current.start) <= 5;
          system.release(index, tap ? (index === 2 ? -1.1 : 1.1) : (event.timeStamp - current.time < 120 ? current.speed : 0));
          wake();
        }}
        onLostPointerCapture={() => {
          if (!drag.current) return;
          drag.current = undefined;
          system.release(index, 0);
        }}>
        <span className={styles.bottleLabel}><b>essenza</b><small>{product}</small></span>
      </button>)}
  </div>;
}
