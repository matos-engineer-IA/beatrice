import Link from 'next/link';
import ProjectCylinder from '../../../components/ProjectCylinder';
import '../lab.css';

export default function CylinderPage() {
  return <main className="lab">
    <nav className="lab-nav"><Link href="/lab">Motion Lab</Link><Link href="/">Project Titanium</Link></nav>
    <section className="shell lab-sculpture-detail">
      <h1>Cylinder Carousel</h1>
      <p>Passe pelos estudos com os botões, as setas do teclado ou arrastando a imagem. A galeria alterna entre perspectiva 3D e uma vista plana para telas pequenas ou movimento reduzido.</p>
      <ProjectCylinder />
    </section>
  </main>;
}
