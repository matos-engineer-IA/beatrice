'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { mountSculpture, SculptureMode } from '../../../packages/interactive-engine/runtime/sculpture-stage';

type Scene = NonNullable<ReturnType<typeof mountSculpture>>;

export default function TitaniumSculpture({ mode = 'combined' }: { mode?: SculptureMode }) {
  const drag = useRef<{ x: number; latest: number; velocity: number; angle: number }>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const [ready, setReady] = useState(false);
  const [broken, setBroken] = useState(false);
  const [angle, setAngle] = useState(0);
  const [force, setForce] = useState(5.2);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const media = surface;
    let cancelled = false;
    let request = 0;

    async function mount() {
      const current = ++request;
      if (preference.matches || scene.current) return;
      try {
        const runtime = await import('../../../packages/interactive-engine/runtime/sculpture-stage');
        if (cancelled || current !== request || preference.matches) return;
        scene.current = runtime.mountSculpture(media, mode, () => {
          scene.current?.dispose();
          scene.current = null;
          setReady(false);
        });
        setReady(Boolean(scene.current));
      } catch {
        if (!cancelled && current === request) setReady(false);
      }
    }

    function changePreference() {
      if (preference.matches) {
        request++;
        scene.current?.dispose();
        scene.current = null;
        setReady(false);
        setBroken(false);
      } else void mount();
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        preference.addEventListener('change', changePreference);
        void mount();
      }
    });
    observer.observe(media);
    return () => {
      cancelled = true;
      observer.disconnect();
      preference.removeEventListener('change', changePreference);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [mode]);

  return <figure className="titanium-sculpture" data-live={ready}>
    <div className="titanium-medium">
      <Image src="/titanium-core.webp" alt="" fill sizes="(max-width: 760px) 100vw, 58vw" unoptimized />
      <canvas ref={canvas} aria-hidden="true"
        onPointerMove={event => {
          const area = event.currentTarget.getBoundingClientRect();
          scene.current?.move((event.clientX-area.left)/area.width, 1-(event.clientY-area.top)/area.height);
          const held = drag.current;
          if (!held) return;
          const now = event.timeStamp;
          held.velocity = (event.clientX - held.x) / Math.max(1, now - held.latest);
          held.angle += (event.clientX - held.x) * .014;
          held.x = event.clientX;
          held.latest = now;
          if (mode === 'product') scene.current?.view(held.angle);
          else scene.current?.drag(held.angle);
          setAngle(held.angle);
        }}
        onPointerLeave={() => scene.current?.leave()}
        onPointerDown={event => {
          if (mode === 'combined') scene.current?.impulse();
          if (!event.isPrimary || event.button !== 0 || (mode !== 'momentum' && mode !== 'product')) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, latest: event.timeStamp, velocity: 0, angle: mode === 'product' ? angle : 0 };
        }}
        onPointerUp={event => {
          const held = drag.current;
          drag.current = undefined;
          if (mode === 'momentum' && held) {
            scene.current?.impulse(held.angle === 0 ? force
              : event.timeStamp - held.latest < 100 ? held.velocity * 6 : 0);
          }
        }}
        onLostPointerCapture={() => { drag.current = undefined; }} />
    </div>
    <figcaption className="titanium-controls">
      <span>Núcleo de titânio</span>
      {ready && mode === 'liquid' && <label>Intensidade <input type="range" min="0" max="2" step=".1" defaultValue="1"
        onChange={event => scene.current?.intensity(Number(event.target.value))} /></label>}
      {ready && (mode === 'particle' || mode === 'combined') && <button type="button" aria-pressed={broken} onClick={() => {
        scene.current?.progress(broken ? 0 : .96);
        setBroken(!broken);
      }}>{broken ? 'Recompor escultura' : 'Dispersar partículas'}</button>}
      {ready && mode === 'momentum' && <>
        <button type="button" onClick={() => scene.current?.impulse(force)}>Aplicar impulso</button>
        <label>Força <input type="range" min="1" max="7" step=".1" value={force}
          onChange={event => setForce(Number(event.target.value))} /></label>
        <label>Restituição <input type="range" min="0" max=".8" step=".04" defaultValue=".36"
          onChange={event => scene.current?.bounce(Number(event.target.value))} /></label>
      </>}
      {ready && mode === 'product' && <>
        {([['Frente', -.42], ['Lateral', 1.15], ['Verso', 2.72]] as const).map(([label,value]) =>
          <button type="button" key={label} aria-pressed={angle === value} onClick={() => {
            scene.current?.view(value);
            setAngle(value);
          }}>{label}</button>)}
        <label>Zoom <input type="range" min="2" max="3.18" step=".01" defaultValue="2.65"
          onChange={event => scene.current?.zoom(Number(event.target.value))} /></label>
      </>}
    </figcaption>
  </figure>;
}
