import Link from 'next/link';
import GenieSurface from '../../../components/lab/GenieSurface';
import '../lab.css';

export default function GeniePage() {
  return <main className="lab">
    <nav className="lab-nav"><Link href="/lab">Motion Lab</Link><Link href="/#projetos">Portfólio</Link></nav>
    <section className="shell lab-sculpture-detail">
      <h1>Genie Scroll</h1>
      <p>A captura do Estúdio Pátio se contrai por faixas e recompõe a forma ao fim do percurso. Ative a deformação e role, ou inspecione a curva pelo controle de progresso.</p>
      <GenieSurface />
    </section>
  </main>;
}
