'use client';

import { useState } from 'react';
import replay from '../../public/portfolio/solar-preview/replay.json';
import styles from './portfolio.module.css';

const captions: Record<string, string> = {
  briefing: 'Briefing recebido',
  classification: 'Segmento classificado',
  rendering: 'Renderização iniciada',
  validating: 'Validação iniciada',
  completed: 'Versão concluída',
};

export default function SolarReplay() {
  const [step, setStep] = useState(0);
  const [page, setPage] = useState(0);
  const event = replay.events[step];
  const finished = event.state === 'completed';
  const notes = [
    replay.briefing.services.join(' · '),
    'Serviços para projetos fotovoltaicos.',
    replay.pages.join(' · ') + ' · ' + replay.sections.length + ' seções.',
    replay.effects.length ? 'Política de exportação verificada. Revelação arquitetural incorporada à mídia.' : 'Política de exportação verificada.',
    'O pacote contém duas páginas e o SiteSpec da geração.',
  ];

  return <div className={styles.replay}>
    <div className={styles.replayBar}>
      <strong>Reprodução de uma geração real</strong>
      <span>Dados fictícios · Core determinístico</span>
    </div>
    <div aria-live="polite">
      <h4>{captions[event.state]}</h4>
      <p>{notes[step]}</p>
    </div>
    <div className={styles.sceneActions}>
      {step > 0 && <button type="button" onClick={() => setStep(step - 1)}>Anterior</button>}
      {!finished && <button type="button" onClick={() => setStep(step + 1)}>Próxima etapa</button>}
      {finished && replay.pages.map((title, index) =>
        <button type="button" key={title} aria-pressed={page === index} onClick={() => setPage(index)}>{title}</button>)}
    </div>
    {finished && <iframe title="Website fictício gerado pela Beatrice" sandbox=""
      src={'/portfolio/solar-preview/' + (page ? 'ofertas.html' : 'index.html')} />}
  </div>;
}
