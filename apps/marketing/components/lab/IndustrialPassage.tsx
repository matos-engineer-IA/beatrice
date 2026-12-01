'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { mountPassage } from '../../../../packages/interactive-engine/effects/industrial-passage/passage';

export default function IndustrialPassage({ tunnel }: { tunnel: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const region = useRef<HTMLElement>(null);
  const scene = useRef<ReturnType<typeof mountPassage>>(null);
  const [enabled, setEnabled] = useState(false);
  const [live, setLive] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    if (!enabled || !element) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false;
    function release() {
      scene.current?.dispose();
      scene.current = null;
      setLive(false);
      setPlaying(false);
    }
    function scroll() {
      const rect = region.current?.getBoundingClientRect();
      if (!tunnel && rect) scene.current?.seek((innerHeight * .75 - rect.top) / (rect.height + innerHeight * .3));
    }
    async function mount() {
      if (preference.matches) { release(); return; }
      try {
        const runtime = await import('../../../../packages/interactive-engine/effects/industrial-passage/passage');
        if (cancelled || preference.matches || scene.current) return;
        scene.current = runtime.mountPassage(element!, tunnel, release);
        setLive(Boolean(scene.current));
        scroll();
      } catch { release(); }
    }
    preference.addEventListener('change', mount);
    window.addEventListener('scroll',scroll,{passive:true});
    void mount();
    return () => {
      cancelled = true;
      preference.removeEventListener('change',mount);
      window.removeEventListener('scroll',scroll);
      release();
    };
  }, [enabled, tunnel]);

  return <figure ref={region} className="titanium-sculpture" data-live={live}>
    <div className="titanium-medium">
      <Image src={tunnel ? "/hyperspace-tunnel.webp" : "/page-flythrough.webp"} fill alt="" sizes="(max-width: 760px) 100vw, 84vw" unoptimized />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
    <figcaption className="titanium-controls">
      <button type="button" onClick={() => setEnabled(!enabled)} aria-pressed={enabled}>
        {enabled ? 'Voltar à vista estática' : 'Abrir cena 3D'}
      </button>
      {enabled && !live && <span role="status">Vista estática disponível.</span>}
      {live && tunnel && <>
        <button type="button" onClick={() => {
          scene.current?.play(!playing);
          setPlaying(!playing);
        }}>{playing ? 'Pausar deslocamento' : 'Iniciar deslocamento'}</button>
        <label>Velocidade <input type="range" min=".25" max="1.5" step=".25" defaultValue="1"
          onChange={event => scene.current?.speed(Number(event.target.value))} /></label>
      </>}
      {live && !tunnel && <>
        <span>Role a página para atravessar a estrutura.</span>
        <button type="button" onClick={() => scene.current?.seek(.2)}>Entrada</button>
        <button type="button" onClick={() => scene.current?.seek(.8)}>Passarela interna</button>
      </>}
    </figcaption>
  </figure>;
}
