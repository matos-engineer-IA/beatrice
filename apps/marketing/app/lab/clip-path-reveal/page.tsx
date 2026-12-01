import Link from 'next/link';
import RevealPlayground from '../../../components/lab/RevealPlayground';
import '../lab.css';

export default function RevealPage() {
  return <main className="lab"><nav className="lab-nav"><Link href="/lab">← Motion Lab</Link><Link href="/">Project Titanium ↗</Link></nav><div className="lab-detail"><p className="lab-kicker">REVELAÇÃO · CSS NATIVO</p><h1>Clip-path<br /><em>Reveal.</em></h1><p>Explore uma máscara geométrica com direção e duração ajustáveis.</p><RevealPlayground /></div></main>;
}
