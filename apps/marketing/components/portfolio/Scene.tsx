'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Project } from './projects';
import styles from './portfolio.module.css';

type Driver = {
  dispose(): void;
  move?(x: number, y: number): void;
  leave?(): void;
  seek?(position: number): void;
  play?(playing: boolean): void;
  progress?(amount: number): void;
  view?(angle: number): void;
  zoom?(value: number): void;
};

export default function Scene({ project }: { project: Project }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const driver = useRef<Driver | null>(null);
  const pressed = useRef<{ point: number; angle: number }>();
  const angle = useRef(0);
  const [status, setStatus] = useState<'loading' | 'live' | 'static'>('loading');
  const [active, setActive] = useState(false);
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let revision = 0;

    function release() {
      driver.current?.dispose();
      driver.current = null;
      setStatus('static');
      setActive(false);
    }

    async function mount() {
      const generation = ++revision;
      release();
      if (preference.matches) return;
      const valid = () => generation === revision && !preference.matches;
      try {
        let runtime: Driver | null = null;
        if (project.id === 'forma' || project.id === 'axiom') {
          const { mountPassage } = await import('../../../../packages/interactive-engine/effects/industrial-passage/passage');
          if (!valid()) return;
          runtime = mountPassage(surface!, project.id === 'axiom', release, project.id === 'forma');
        } else if (project.id === 'atlas' || project.id === 'noma') {
          const original = image.current;
          if (!original) return;
          await original.decode();
          if (project.id === 'atlas') {
            const { mountLiquidImage } = await import('../../../../packages/interactive-engine/effects/liquid-reveal/image-stage');
            if (!valid()) return;
            runtime = mountLiquidImage(surface!, original, release);
          } else {
            const { mountGenie } = await import('../../../../packages/interactive-engine/effects/genie-scroll/genie');
            if (!valid()) return;
            runtime = mountGenie(surface!, original);

          }
        } else {
          const { mountSculpture } = await import('../../../../packages/interactive-engine/runtime/sculpture-stage');
          if (!valid()) return;
          runtime = mountSculpture(surface!, project.id === 'vitra' ? 'particle' : 'product',
            release, project.id === 'vitra' ? 'glass' : 'helmet');
        }
        driver.current = runtime;
        setStatus(runtime ? 'live' : 'static');
      } catch {
        if (valid()) release();
      }
    }
    function scroll() {
      if (project.id !== 'noma') return;
      const position = surface!.getBoundingClientRect();
      driver.current?.seek?.((innerHeight * .8 - position.top) / (position.height + innerHeight * .52));
    }

    preference.addEventListener('change', mount);
    window.addEventListener('scroll', scroll, { passive: true });
    void mount();
    return () => {
      revision++;
      preference.removeEventListener('change', mount);
      window.removeEventListener('scroll', scroll);
      if (driver.current) {
        driver.current.dispose();
        if (project.id !== 'noma') surface.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
      }
      driver.current = null;
    };
  }, [project.id]);

  const helmetView = ['/portfolio/vortex.webp', '/portfolio/vortex-side.webp', '/portfolio/vortex-back.webp'];

  return <div className={styles.scene} data-state={status}>
    <div className={styles.sceneFrame}>
      {'image' in project && <Image ref={image}
        src={project.id === 'vortex' ? helmetView[view] : project.image} alt={project.alt}
        fill unoptimized sizes="(max-width: 760px) 100vw, 55vw" />}
      <canvas ref={canvas} aria-hidden="true" onPointerMove={event => {
        const area = event.currentTarget.getBoundingClientRect();
        driver.current?.move?.((event.clientX - area.left) / area.width, 1 - (event.clientY - area.top) / area.height);
        if (pressed.current) {
          angle.current = pressed.current.angle + (event.clientX - pressed.current.point) * .014;
          driver.current?.view?.(angle.current);
        }
      }} onPointerLeave={() => driver.current?.leave?.()} onPointerDown={event => {
        if (project.id !== 'vortex' || !event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        pressed.current = { point: event.clientX, angle: angle.current };
      }} onLostPointerCapture={() => { pressed.current = undefined; }} />
    </div>
    <div className={styles.sceneActions}>
      {status === 'static' && <span>Vista estática</span>}
      {status === 'live' && project.id === 'atlas' && <button type="button" onClick={() => {
        for (let index = 0; index < 9; index++) {
          driver.current?.move?.(.28 + index * .055, .49 + Math.sin(index * .6) * .08);
        }
        driver.current?.leave?.();
      }}>Revelar fotografia</button>}
      {status === 'live' && project.id === 'noma' && <button type="button" aria-pressed={active} onClick={() => {
        driver.current?.seek?.(active ? 0 : .5);
        setActive(!active);
      }}>{active ? 'Recompor ambiente' : 'Curvar a imagem'}</button>}
      {status === 'live' && project.id === 'vitra' && <button type="button" aria-pressed={active} onClick={() => {
        driver.current?.progress?.(active ? 0 : .94);
        setActive(!active);
      }}>{active ? 'Recompor vidro' : 'Dispersar vidro'}</button>}
      {status === 'live' && project.id === 'axiom' && <button type="button" aria-pressed={active} onClick={() => {
        driver.current?.play?.(!active);
        setActive(!active);
      }}>{active ? 'Pausar percurso' : 'Iniciar percurso'}</button>}
      {status === 'live' && project.id === 'forma' && ['Entrada', 'Pátio', 'Galeria'].map((label, index) =>
        <button type="button" key={label} aria-pressed={view === index} onClick={() => {
          driver.current?.seek?.(index * .43);
          setView(index);
        }}>{label}</button>)}
      {project.id === 'vortex' && ['Frente', 'Perfil', 'Verso'].map((label, index) =>
        <button type="button" key={label} aria-pressed={view === index} onClick={() => {
          angle.current = index * Math.PI / 2 - .42;
          driver.current?.view?.(angle.current);
          setView(index);
        }}>{label}</button>)}
      {status === 'live' && project.id === 'vortex' && <button type="button" aria-pressed={zoom} onClick={() => {
        driver.current?.zoom?.(zoom ? 3.65 : 4.3);
        setZoom(!zoom);
      }}>Zoom</button>}
    </div>
  </div>;
}
