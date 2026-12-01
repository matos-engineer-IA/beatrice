'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import '../../../../packages/interactive-engine/effects/clip-path-reveal/reveal.css';

type Direction = 'horizontal' | 'vertical' | 'diagonal' | 'circle' | 'split' | 'polygon';

export default function RevealPlayground() {
  const [direction, setDirection] = useState<Direction>('diagonal');
  const [duration, setDuration] = useState(700);
  const surface = useRef<HTMLDivElement>(null);
  const frame = useRef<number>();
  useEffect(() => () => { if (frame.current !== undefined) cancelAnimationFrame(frame.current); }, []);
  function play() {
    const element = surface.current;
    if (!element) return;
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    element.classList.remove('ti-reveal-visible');
    element.dataset.reveal = direction;
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => element.classList.add('ti-reveal-visible'));
    });
  }
  function reset() {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    surface.current?.removeAttribute('data-reveal');
    surface.current?.classList.remove('ti-reveal-visible');
    setDirection('diagonal');
    setDuration(700);
  }
  return <div className="playground"><div className="playground-stage"><div ref={surface} className="ti-reveal playground-art" style={{ '--ti-duration': `${duration}ms` } as React.CSSProperties} ><Image src="/studies/energia-solar.webp" alt="Captura do estudo conceitual Horizonte Solar" fill
      sizes="(max-width: 760px) 100vw, 62vw" /></div></div><div className="playground-controls"><label>Direção<select value={direction} onChange={e => setDirection(e.target.value as Direction)}><option value="diagonal">Diagonal</option><option value="horizontal">Horizontal</option><option value="vertical">Vertical</option><option value="circle">Círculo</option><option value="split">Abertura central</option><option value="polygon">Polígono editorial</option></select></label><label>Duração <span>{duration} ms</span><input type="range" min="200" max="2000" step="100" value={duration} onChange={e => setDuration(Number(e.target.value))} /></label><div className="control-actions"><button onClick={play}>Reproduzir ↗</button><button onClick={reset}>Restaurar padrão</button></div><pre aria-label="Configuração JSON">{JSON.stringify({ effect_id: 'motion.clip-path-reveal.v1', direction, duration_ms: duration }, null, 2)}</pre></div></div>;
}
