import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductViews from '../../../components/lab/ProductViews';
import LiquidStudy from '../../../components/lab/LiquidStudy';
import IndustrialPassage from '../../../components/lab/IndustrialPassage';
import TitaniumSculpture from '../../../components/TitaniumSculpture';
import '../lab.css';

const effects = {
  'object-momentum': {
    title: 'Object Click Momentum',
    description: 'Aplique torque ao núcleo. O conjunto trabalha em torno de um eixo com mola, amortecimento e batentes.',
    mode: 'momentum',
  },
  'product-flip': {
    title: '3D Product Flip',
    description: 'Inspecione a estrutura, a lateral e o verso da escultura. Use os ângulos, arraste ou ajuste o zoom.',
    mode: 'product',
  },
  'page-flythrough': {
    title: '3D Page Flythrough',
    description: 'Atravesse uma galeria industrial com a rolagem ou salte direto para os pontos de inspeção.',
    mode: 'flythrough',
  },
  'hyperspace-tunnel': {
    title: 'Hyperspace Tunnel',
    description: 'Percorra uma passagem de anéis estruturais e ajuste a velocidade da câmera.',
    mode: 'tunnel',
  },
  'liquid-reveal': {
    title: 'Liquid Cursor Reveal',
    description: 'Deslize sobre a escultura para revelar a liga de cobre sob a superfície. A velocidade altera o rastro.',
    mode: 'liquid',
  },
  'particle-disintegration': {
    title: 'Particle Disintegration',
    description: 'Disperse e recomponha partículas amostradas das placas da escultura.',
    mode: 'particle',
  },
} as const;

export function generateStaticParams() {
  return Object.keys(effects).map(effect => ({ effect }));
}

export default function EffectPage({ params }: { params: { effect: string } }) {
  const experiment = Object.hasOwn(effects, params.effect) ? effects[params.effect as keyof typeof effects] : null;
  if (!experiment) notFound();
  return <main className="lab">
    <nav className="lab-nav"><Link href="/lab">Motion Lab</Link><Link href="/">Project Titanium</Link></nav>
    <section className="shell lab-sculpture-detail">
      <h1>{experiment.title}</h1>
      <p>{experiment.description}</p>
      {experiment.mode === 'flythrough' || experiment.mode === 'tunnel'
        ? <IndustrialPassage tunnel={experiment.mode === 'tunnel'} />
        : <TitaniumSculpture mode={experiment.mode} />}
      {experiment.mode === 'liquid' && <div className="chapter">
        <h2>Revelação aplicada a um projeto</h2>
        <p>Ative a superfície e passe o ponteiro para recuperar as cores da captura.</p>
        <LiquidStudy />
      </div>}
      {experiment.mode === 'product' && <section className="chapter" aria-label="Vistas estáticas do produto">
        <h2>Modo de imagens</h2>
        <p>Escolha um ângulo entre três renderizações locais do objeto.</p>
        <ProductViews />
      </section>}
    </section>
  </main>;
}
