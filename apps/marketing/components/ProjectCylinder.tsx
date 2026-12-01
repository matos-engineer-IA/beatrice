'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { projects } from '../lib/projects';
import { faceAngle, snapSteps } from '../../../packages/interactive-engine/effects/cylinder-carousel/geometry';

export default function ProjectCylinder() {
  const [face, setFace] = useState(0);
  const rotor = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; latest: number; time: number; velocity: number }>();
  const count = projects.length;
  const index = ((face % count) + count) % count;
  const project = projects[index];
  const rotate = (step: number) => setFace(current => current + step);

  function finish(step: number) {
    drag.current = undefined;
    rotor.current?.style.removeProperty('--drag-angle');
    rotor.current?.removeAttribute('data-dragging');
    if (step) rotate(step);
  }

  return <div className="project-cylinder" role="region" aria-label="Galeria de estudos conceituais"
    onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      rotate(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
    <div className="cylinder-stage project-art"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { start: event.clientX, latest: event.clientX, time: event.timeStamp, velocity: 0 };
        rotor.current?.setAttribute('data-dragging', '');
      }}
      onPointerMove={event => {
        const state = drag.current;
        if (!state) return;
        state.velocity = (event.clientX - state.latest) / Math.max(1, event.timeStamp - state.time);
        state.latest = event.clientX;
        state.time = event.timeStamp;
        const angle = Math.max(-44, Math.min(44, (event.clientX - state.start) * .16));
        rotor.current?.style.setProperty('--drag-angle', angle + 'deg');
      }}
      onPointerUp={event => {
        const state = drag.current;
        if (state) finish(snapSteps(event.clientX - state.start,
          event.timeStamp - state.time < 80 ? state.velocity : 0, event.currentTarget.clientWidth));
      }}
      onLostPointerCapture={() => { if (drag.current) finish(0); }}
      onPointerCancel={() => finish(0)}>
      <div ref={rotor} className="cylinder-rotor" style={{ '--turn': -faceAngle(face, count) + 'deg' } as React.CSSProperties}>
        {projects.map((item, position) => <div className="cylinder-face" key={item.slug}
          data-current={position === index} aria-hidden={position !== index}
          style={{ '--face-angle': faceAngle(position, count) + 'deg' } as React.CSSProperties}>
          <Image src={'/studies/' + item.slug + '.webp'} fill draggable={false}
            sizes="(max-width: 760px) 100vw, 76vw" alt={'Captura do website conceitual ' + item.title} />
        </div>)}
      </div>
    </div>
    <div className="cylinder-details">
      <div aria-live="polite">
        <p className="caption">{project.category} · Estudo conceitual</p>
        <h3>{project.title}</h3>
        <p>{project.objective} {project.decision}</p>
        <a className="underlink" href={'/estudos/' + project.slug + '.html'} target="_blank" rel="noopener noreferrer">
          Explorar demonstração <span aria-hidden="true">↗</span>
        </a>
        {project.slug === 'arquitetura' && <a className="underlink cylinder-genie" href="/lab/genie-scroll">
          Experimentar a capa em movimento
        </a>}
      </div>
      <div className="cylinder-buttons">
        <button type="button" onClick={() => rotate(-1)}>Anterior</button>
        <button type="button" onClick={() => rotate(1)}>Próximo</button>
      </div>
    </div>
    <noscript><ul>{projects.map(item => <li key={item.slug}><a href={'/estudos/' + item.slug + '.html'}>{item.title}</a></li>)}</ul></noscript>
  </div>;
}
