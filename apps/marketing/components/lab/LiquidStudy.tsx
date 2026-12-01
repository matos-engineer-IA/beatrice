'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { mountLiquidImage } from '../../../../packages/interactive-engine/effects/liquid-reveal/image-stage';

export default function LiquidStudy() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const runtime = useRef<ReturnType<typeof mountLiquidImage>>(null);
  const [enabled,setEnabled] = useState(false);
  const [live,setLive] = useState(false);
  useEffect(() => {
    const surface = canvas.current;
    const texture = image.current;
    if (!enabled || !surface || !texture) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    function release() {
      runtime.current?.dispose();
      runtime.current = null;
      setLive(false);
    }
    function mount() {
      release();
      if (preference.matches) return;
      try {
        runtime.current = mountLiquidImage(surface!,texture!,release);
        setLive(Boolean(runtime.current));
      } catch { release(); }
    }
    texture.addEventListener('load',mount);
    preference.addEventListener('change',mount);
    mount();
    return () => {
      preference.removeEventListener('change',mount);
      texture.removeEventListener('load',mount);
      release();
    };
  }, [enabled]);

  return <figure className="titanium-sculpture" data-live={live}>
    <div className="titanium-medium">
      <Image ref={image} src="/studies/energia-solar.webp" alt="Captura do estudo conceitual Horizonte Solar"
        fill sizes="(max-width: 760px) 100vw, 82vw" />
      <canvas ref={canvas} aria-hidden="true" onPointerMove={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        runtime.current?.move((event.clientX-rect.left)/rect.width,1-(event.clientY-rect.top)/rect.height);
      }} onPointerLeave={() => runtime.current?.leave()} />
    </div>
    <figcaption className="titanium-controls">
      <span>Horizonte Solar</span>
      <button type="button" aria-pressed={enabled} onClick={() => setEnabled(!enabled)}>
        {enabled ? 'Voltar à captura original' : 'Ativar revelação cromática'}
      </button>
    </figcaption>
  </figure>;
}
