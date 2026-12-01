'use client';

import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Component, useState, type ReactNode } from 'react';
import { projects } from './projects';
import styles from './portfolio.module.css';
import '../../../../packages/interactive-engine/effects/clip-path-reveal/menu.css';

const Scene = dynamic(() => import('./Scene'), { loading: () => <p role="status">Preparando a demonstração…</p> });
const Collection = dynamic(() => import('./ObscuraCollection'));
const Replay = dynamic(() => import('./SolarReplay'));
const Essenza = dynamic(() => import('./EssenzaDisplay'));

class StudyBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function Menu() {
  const [choice, setChoice] = useState(0);
  const dishes = [['Da horta', 'Vegetais da estação, ervas frescas e creme cítrico.'],
    ['Da brasa', 'Peixe grelhado, legumes verdes e molho leve.'],
    ['Da confeitaria', 'Bolo de chocolate, frutas vermelhas e hortelã.']];
  return <div className={styles.menu + " ti-menu"}>
    <div className={styles.sceneActions}>
      {dishes.map(([label], index) => <button type="button" key={label} aria-pressed={choice === index}
        onClick={() => setChoice(index)}>{label}</button>)}
    </div>
    <p aria-live="polite"><span className="ti-menu-caption" key={choice}><strong>{dishes[choice][0]}</strong> · {dishes[choice][1]}</span></p>
    {choice === 1 && <div className={styles.menuPhoto + " ti-menu-image"} data-mask="diagonal" key={choice}>
      <Image src="/portfolio/nero.webp" alt="Peixe com legumes verdes" fill unoptimized sizes="(max-width: 760px) 100vw, 45vw" />
    </div>}
    {choice !== 1 && <div className={styles.menuPhoto + " ti-menu-image"} data-mask={choice === 0 ? 'split' : 'editorial'} key={choice}>
      <Image src={choice === 0 ? '/portfolio/nero-garden.webp' : '/portfolio/nero-dessert.webp'}
        alt={choice === 0 ? 'Vegetais e ervas em um prato' : 'Sobremesa com frutas'} fill unoptimized sizes="(max-width: 760px) 100vw, 45vw" />
    </div>}
  </div>;
}

export default function SelectedProjects() {
  const [active, setActive] = useState<string>();
  return <div className={styles.portfolio}>
    {projects.map(project => {
      const open = active === project.id;
      const cover = 'image' in project && <div className={styles.cover}>
        <Image src={project.image} alt={project.alt} fill unoptimized sizes="(max-width: 760px) 100vw, (max-width: 1100px) 55vw, 45vw" />
      </div>;
      return <article className={styles.site} key={project.id} id={'projeto-' + project.id}
        data-study={project.id} aria-labelledby={'title-' + project.id}>
        <header className={styles.mast}><span>{project.name}</span><span>Estudo conceitual</span></header>
        <div className={styles.siteGrid}>
          <div className={styles.copy}>
            <p className={styles.sector}>{project.sector}</p>
            <h3 id={'title-' + project.id}>{project.title}</h3>
            <p>{project.copy}</p>
            <button type="button" className={styles.action} aria-expanded={open} aria-controls={'experiencia-' + project.id}
              onClick={() => setActive(open ? undefined : project.id)}>{open ? 'Fechar demonstração' : project.action}</button>
          </div>
          <div className={styles.visual} id={'experiencia-' + project.id}>
            {open ? <StudyBoundary fallback={cover || <p>Experiência indisponível.</p>}>
              {project.id === 'solar' ? <Replay /> : project.id === 'obscura' ? <Collection />
                : project.id === 'essenza' ? <Essenza active />
                  : project.id === 'nero' ? <Menu /> : <Scene project={project} />}
            </StudyBoundary> : project.id === 'essenza'
              ? <div className={styles.shelf} aria-hidden="true">
                {project.details.map((label, index) => <div className={styles.bottle} data-pack={index}
                  key={label} style={{ left: [22, 50, 78][index] + '%' }}>
                  <span className={styles.bottleLabel}><b>essenza</b><small>{label}</small></span>
                </div>)}
              </div> : cover}
          </div>
        </div>
        <ul className={styles.siteNav} aria-label={'Áreas de ' + project.name}>
          {project.details.map(label => <li key={label}>{label}</li>)}
        </ul>
      </article>;
    })}
  </div>;
}
