import Image from 'next/image';
import Header from '../components/Header';
import Wordmark from '../components/Wordmark';
import { brand, contactEmail } from '../lib/brand';
import Briefing from '../components/Briefing';
import SelectedProjects from '../components/portfolio/SelectedProjects';

const services = [
  ['Design digital', 'Dê à sua empresa uma identidade que se reconhece em cada tela.', 'Identidade visual, direção de arte e interfaces para sites, produtos e plataformas.'],
  ['Engenharia web', 'Transforme visitas em pedidos de orçamento, vendas ou uso recorrente.', 'Sites institucionais, landing pages, catálogos e sistemas web sob medida.'],
  ['Automação', 'Reduza a digitação repetida entre os sistemas que sua equipe usa.', 'Integração de formulários ao CRM, triagem de solicitações e fluxos de aprovação.'],
  ['Inteligência artificial', 'Use assistentes para organizar informações e acelerar tarefas definidas.', 'Agentes para qualificação, consulta a documentos e preparação de briefings com revisão.'],
  ['Infraestrutura', 'Mantenha seu produto disponível e preparado para evoluir.', 'Hospedagem, monitoramento, manutenção e ciclos de melhoria.'],
];

const process = [
  ['Escutar', 'Entendemos a oferta, o público e o que a página precisa resolver.'],
  ['Desenhar', 'Transformamos essas decisões em uma direção visual e uma primeira versão navegável.'],
  ['Construir', 'Implementamos, verificamos as interações e ajustamos a experiência antes da entrega.'],
];

export default function Home() {
  const email = contactEmail();

  return (
    <>
      <a className="skip" href="#conteudo">Ir para o conteúdo</a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <div className="hero-art" aria-hidden="true">
            <Image className="hero-image" src="/titanium-monolith.webp" alt="" width={1536} height={1024}
              priority unoptimized sizes="(max-width: 760px) 100vw, 72vw" />
          </div>
          <div className="shell hero-inner">
            <div className="hero-copy">
              <h1 id="hero-title">Engenharia <span>para o digital.</span></h1>
              <p className="hero-description">{brand.productDescription}</p>
              <div className="hero-bottom">
                <a className="button project-cta" href="#beatrice">Criar meu projeto com {brand.assistantName} <span aria-hidden="true">↗</span></a>
                <a className="underlink" href="#projetos">Explorar projetos <span aria-hidden="true">↓</span></a>
              </div>
            </div>
          </div>
        </section>

        <section className="manifesto" aria-labelledby="manifesto-title">
          <div className="shell manifesto-inner">
            <h2 id="manifesto-title">Da interface à infraestrutura.</h2>
            <p>Projetamos a experiência de quem usa e a operação de quem mantém. Conteúdo, código e integrações são desenvolvidos juntos para que o produto acompanhe as mudanças do negócio.</p>
          </div>
        </section>

        <section className="shell chapter services" id="servicos">
          <div className="chapter-intro">
            <h2>Capacidades.</h2>
            <p>Escolha a capacidade que responde ao seu desafio, da identidade de uma marca à operação de um sistema.</p>
          </div>
          <div className="service-list">
            {services.map(([name, benefit, description], i) => (
              <details className="service-row" key={name} open={i === 0 ? true : undefined}>
                <summary><span className="index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span>{name}</span><span className="service-indicator" aria-hidden="true" /></summary>
                <div className="service-description"><p><strong>{benefit}</strong></p><p>{description}</p></div>
              </details>
            ))}
          </div>
        </section>

        <section className="portfolio" id="projetos">
          <div className="shell chapter">
            <div className="chapter-intro">
              <h2>Projetos selecionados.</h2>
              <p>Explore dez estudos conceituais de diferentes setores diretamente nesta página.</p>
            </div>
            <SelectedProjects />
          </div>
        </section>

        <section className="shell chapter process" aria-labelledby="process-title">
          <div className="chapter-intro">
            <h2 id="process-title">Do escopo à entrega.</h2>
            <p>Você acompanha as decisões de projeto, avalia a versão navegável e orienta os ajustes antes da entrega.</p>
          </div>
          <ol className="process-steps">
            {process.map(([title, text], i) => (
              <li key={title}><span className="index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </section>

        <section className="beatrice-band"><div className="shell chapter"><Briefing /></div></section>
        <section className="closing" id="contato">
          <div className="shell closing-inner">
            <div><h2>Seu próximo projeto começa pelo escopo.</h2><p>Organize o que sua empresa precisa e gere uma demonstração para avaliar a direção do projeto.</p></div>
            <div className="closing-actions">
              <a className="button project-cta" href="#beatrice">Iniciar meu briefing <span aria-hidden="true">↗</span></a>
              {email && <a className="underlink" href={`mailto:${email}`}>Falar por e-mail</a>}
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer"><div className="shell footer-inner">
        <Wordmark />
        <p>{brand.brandTagline}</p><a className="underlink" href="#inicio">Voltar ao topo ↑</a>
      </div></footer>
    </>
  );
}
