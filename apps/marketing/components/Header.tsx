'use client';

import { useRef } from 'react';
import Wordmark from './Wordmark';
import { brand } from '../lib/brand';

function Navigation({ close }: { close?: () => void }) {
  return (
    <>
      <a href="#projetos" onClick={close}>Projetos</a>
      <a href="#servicos" onClick={close}>Serviços</a>
      <a href="#beatrice" onClick={close}>{brand.assistantName}</a>
      <a href="#contato" onClick={close}>Contato</a>
    </>
  );
}

export default function Header() {
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  function close() {
    if (menu.current) menu.current.open = false;
  }

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Wordmark />
        <nav className="desktop-nav" aria-label="Navegação principal"><Navigation /></nav>
        <a className="header-cta" href="#beatrice">Iniciar projeto <span aria-hidden="true">↗</span></a>
        <details className="mobile-menu" ref={menu} onKeyDown={event => {
          if (event.key === 'Escape' && menu.current?.open) {
            close();
            trigger.current?.focus();
          }
        }}>
          <summary ref={trigger}>Menu <span aria-hidden="true" /></summary>
          <nav aria-label="Navegação principal"><Navigation close={close} /></nav>
        </details>
      </div>
    </header>
  );
}
