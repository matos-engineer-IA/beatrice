import Image from 'next/image';
import Link from 'next/link';
import './lab.css';

export default function Lab() {
  return <main className="lab">
    <nav className="lab-nav"><Link href="/">Project Titanium ↗</Link><span>Motion Lab</span></nav>
    <header className="lab-hero lab-overhaul-hero">
      <div>
        <h1>Titanium<br /><em>Motion Lab.</em></h1>
        <p>Esculturas interativas, ambientes 3D e experiências para sites.</p>
        <a className="lab-link" href="#experimentos">Explorar experimentos</a>
      </div>
      <div className="lab-hero-image">
        <Image src="/titanium-core.webp" alt="Núcleo de titânio com placas usinadas" fill
          sizes="(max-width: 760px) 100vw, 47vw" priority />
      </div>
    </header>
    <section id="experimentos" className="lab-experiment"><div><p className="lab-kicker">ESTUDO 01 · REVELAÇÃO</p><h2>Forma em<br />movimento.</h2><p>Uma captura do estudo Horizonte Solar se abre por recortes geométricos. Experimente direção e duração na demonstração interativa.</p><Link className="lab-link" href="/lab/clip-path-reveal">Abrir Clip-path Reveal ↗</Link></div><div className="lab-sculpture"><Image src="/titanium-core.webp" alt="Escultura em placas de titânio, renderizada pelo motor" fill sizes="(max-width: 760px) 100vw, 55vw" /></div></section>
    <section className="shell chapter lab-graphics" aria-label="Experimentos gráficos">
      <h2>Matéria em movimento.</h2>
      <ul>
        <li><Link href="/lab/particle-disintegration">Desintegrar a escultura</Link></li>
        <li><Link href="/lab/liquid-reveal">Revelar a superfície líquida</Link></li>
        <li><Link href="/lab/page-flythrough">Atravessar a galeria industrial</Link></li>
        <li><Link href="/lab/hyperspace-tunnel">Percorrer o túnel</Link></li>
        <li><Link href="/lab/genie-scroll">Deformar a capa editorial</Link></li>
        <li><Link href="/lab/object-momentum">Aplicar torque ao núcleo</Link></li>
        <li><Link href="/lab/product-flip">Inspecionar o objeto em 3D</Link></li>
        <li><Link href="/lab/agentic-build">Gerar um site com a Beatrice</Link></li>
        <li><Link href="/lab/cylinder-carousel">Girar a galeria de estudos</Link></li>
      </ul>
    </section>
    <footer className="lab-footer"><span>Project Titanium · Motion Lab</span><Link href="/">Voltar ao site ↑</Link></footer>
  </main>;
}
