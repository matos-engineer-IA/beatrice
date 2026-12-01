import Link from 'next/link';
import Briefing from '../../../components/Briefing';
import '../lab.css';

export default function AgenticBuildPage() {
  return <main className="lab">
    <nav className="lab-nav"><Link href="/lab">Motion Lab</Link><Link href="/">Project Titanium</Link></nav>
    <section className="shell lab-sculpture-detail">
      <h1>Agentic Build</h1>
      <p>Acompanhe a geração de um site fictício, da fila até a versão que o worker prepara e valida. A prévia usa o mesmo fluxo da home.</p>
      <Briefing />
    </section>
  </main>;
}
