'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { mountGenie } from '../../../../packages/interactive-engine/effects/genie-scroll/genie';

export default function GenieSurface() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const original = useRef<HTMLImageElement>(null);
  const stage = useRef<ReturnType<typeof mountGenie>>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const node = canvas.current;
    const image = original.current;
    if (!enabled || !node || !image) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let auto = true;

    function scroll() {
      if (!auto) return;
      const bounds = node!.getBoundingClientRect();
      stage.current?.seek((innerHeight * .85 - bounds.top) / (bounds.height + innerHeight * .6));
    }
    function mount() {
      stage.current?.dispose();
      stage.current = preference.matches ? null : mountGenie(node!, image!);
      setReady(Boolean(stage.current));
      scroll();
    }
    image.addEventListener('load',mount);
    preference.addEventListener('change',mount);
    window.addEventListener('scroll',scroll,{ passive:true });
    const stopScrollSync = () => { auto = false; };
    const resumeScrollSync = () => { auto = true; scroll(); };
    node.addEventListener('genie-manual',stopScrollSync);
    node.addEventListener('genie-scroll',resumeScrollSync);
    mount();
    return () => {
      image.removeEventListener('load',mount);
      preference.removeEventListener('change',mount);
      window.removeEventListener('scroll',scroll);
      node.removeEventListener('genie-manual',stopScrollSync);
      node.removeEventListener('genie-scroll',resumeScrollSync);
      stage.current?.dispose();
      stage.current = null;
      setReady(false);
    };
  }, [enabled]);

  return <figure className="titanium-sculpture" data-live={ready}>
    <div className="titanium-medium">
      <Image ref={original} src="/studies/arquitetura.webp" alt="" fill sizes="(max-width: 760px) 100vw, 80vw" />
      <canvas className="genie-canvas" ref={canvas} aria-hidden="true" />
    </div>
    <figcaption className="titanium-controls">
      <button type="button" onClick={() => setEnabled(!enabled)} aria-pressed={enabled}>
        {enabled ? 'Voltar à vista estática' : 'Ativar deformação'}
      </button>
      {enabled && !ready && <span role="status">Vista estática disponível.</span>}
      {ready && <>
        <label>Curvatura <input type="range" min="0" max="1" step=".05" defaultValue=".8"
          onChange={event => stage.current?.curve(Number(event.target.value))} /></label>
        <label>Progresso <input type="range" min="0" max="1" step=".02" defaultValue="0"
          onChange={event => {
            canvas.current?.dispatchEvent(new Event('genie-manual'));
            stage.current?.seek(Number(event.target.value));
          }} /></label>
        <button type="button" onClick={() => canvas.current?.dispatchEvent(new Event('genie-scroll'))}>
          Sincronizar com a rolagem
        </button>
      </>}
    </figcaption>
  </figure>;
}
