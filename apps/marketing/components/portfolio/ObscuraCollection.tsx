'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { faceAngle, snapSteps } from '../../../../packages/interactive-engine/effects/cylinder-carousel/geometry';
import styles from './portfolio.module.css';

const pieces = [
  ['Jaqueta Sombra', 'silhouette', 'Camada externa de silhueta ampla.'],
  ['Camiseta Linha', 'line', 'Gola fechada e linhas retas.'],
  ['Camiseta Luz', 'core', 'Malha clara para compor em camadas.'],
];

export default function ObscuraCollection() {
  const [turn, setTurn] = useState(0);
  const wheel = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ start: number; last: number; time: number; speed: number }>();
  const current = (turn % pieces.length + pieces.length) % pieces.length;
  const move = (step: number) => setTurn(value => value + step);
  function end() {
    pointer.current = undefined;
    wheel.current?.style.removeProperty('--drag-angle');
    wheel.current?.removeAttribute('data-dragging');
  }

  return <div className={styles.collection} onKeyDown={event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  }}>
    <div className={styles.collectionStage} onPointerDown={event => {
      if (event.button !== 0 || !event.isPrimary) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      pointer.current = { start: event.clientX, last: event.clientX, time: event.timeStamp, speed: 0 };
      wheel.current?.setAttribute('data-dragging', '');
    }} onPointerMove={event => {
      const drag = pointer.current;
      if (!drag) return;
      drag.speed = (event.clientX - drag.last) / Math.max(1, event.timeStamp - drag.time);
      drag.last = event.clientX;
      drag.time = event.timeStamp;
      wheel.current?.style.setProperty('--drag-angle', Math.max(-40, Math.min(40, (drag.last - drag.start) * .25)) + 'deg');
    }} onPointerUp={event => {
      const drag = pointer.current;
      if (drag) move(snapSteps(event.clientX - drag.start, event.timeStamp - drag.time < 90 ? drag.speed : 0, event.currentTarget.clientWidth));
      end();
    }} onLostPointerCapture={end}>
      <div ref={wheel} className={styles.collectionWheel} style={{ '--turn': -faceAngle(turn, pieces.length) + 'deg' } as React.CSSProperties}>
        {pieces.map(([name, file], index) => <div key={file} className={styles.collectionFace}
          aria-hidden={current !== index} data-current={current === index}
          style={{ '--angle': faceAngle(index, pieces.length) + 'deg' } as React.CSSProperties}>
          <Image src={'/portfolio/' + file + '.webp'} fill unoptimized draggable={false} sizes="(max-width: 760px) 100vw, 45vw" alt={name} />
        </div>)}
      </div>
    </div>
    <div className={styles.sceneActions}>
      <button type="button" onClick={() => move(-1)}>Anterior</button>
      <span aria-live="polite">{pieces[current][0]}</span>
      <button type="button" onClick={() => move(1)}>Próxima</button>
    </div>
    <p className={styles.productNote}>{pieces[current][2]}</p>
  </div>;
}
