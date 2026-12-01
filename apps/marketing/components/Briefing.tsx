'use client';

import { brand } from '../lib/brand';
import { useEffect, useRef, useState } from 'react';
import { beatrice, core, fields, type CoreState, type CoreSiteSummary, type Field, type Session } from '../lib/beatrice';

const steps = Object.keys(fields) as Field[];
const categories = { commerce: 'Comércio', services: 'Serviços', institutional: 'Institucional' };
const featureNames: Record<string, string> = {
  catalog: 'Catálogo demonstrativo', categories: 'Categorias', featured: 'Destaques',
  contact: 'Área de contato ilustrativa', gallery: 'Galeria demonstrativa', 'chat-demo': 'Prévia estática de chatbot',
};

const jobLabels: Record<CoreState, string> = {
  queued: 'Na fila', planning: 'Planejando o site', rendering: 'Renderizando as páginas',
  validating: 'Validando a versão', completed: 'Versão pronta', failed: 'Geração interrompida',
  cancelled: 'Geração cancelada',
};

export default function Briefing() {
  const [token, setToken] = useState('');
  const [session, setSession] = useState<Session>();
  const [editing, setEditing] = useState<Field>();
  const [draft, setDraft] = useState('');
  const [preview, setPreview] = useState('');
  const [previewLink, setPreviewLink] = useState('');
  const [embeddedLink, setEmbeddedLink] = useState('');
  const [siteSummary, setSiteSummary] = useState<CoreSiteSummary>();
  const [narrow, setNarrow] = useState(false);
  const [retentionAccepted, setRetentionAccepted] = useState(false);
  const [jobState, setJobState] = useState<CoreState>();
  const project = useRef<Awaited<ReturnType<typeof core.create>>>();
  const briefingSnapshot = useRef('');
  const polling = useRef<AbortController>();
  useEffect(() => () => polling.current?.abort(), []);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const answer = useRef<HTMLTextAreaElement>(null);
  const review = useRef<HTMLHeadingElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const field = editing ?? session?.field;
  const step = field ? steps.indexOf(field) + 1 : steps.length;
  const started = Boolean(session);

  useEffect(() => {
    if (!started) return;
    if (preview) previewHeading.current?.focus();
    else if (field) answer.current?.focus();
    else review.current?.focus();
  }, [started, field, preview]);

  async function run(label: string, action: () => Promise<void>) {
    if (busy) return;
    setError('');
    setBusy(label);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error && !['TypeError', 'TimeoutError'].includes(cause.name)
        ? cause.message : 'Não foi possível acessar a Beatrice. Tente novamente.');
    } finally {
      setBusy('');
    }
  }

  function edit(field: Field) {
    setEditing(field);
    setDraft(session?.answers[field] ?? '');
    setError('');
  }

  function submit() {
    if (!field) return;
    if (!draft.trim()) {
      setError('Preencha este campo para continuar.');
      answer.current?.focus();
      return;
    }
    void run('Processando resposta…', async () => {
      setSession(await beatrice.answer(token, field, draft));
      setDraft('');
      setEditing(undefined);
      setPreview('');
      setPreviewLink('');
      setEmbeddedLink('');
      setSiteSummary(undefined);
      setJobState(undefined);
    });
  }

  function generate() {
    if (!session || !retentionAccepted) return;
    const { contact, ...answers } = session.answers;
    const normalizedContact = contact?.trim().toLowerCase();
    const briefing = {
      ...answers,
      contact: ['e-mail', 'email', 'whatsapp', 'telefone'].includes(normalizedContact ?? '')
        ? normalizedContact : 'a definir',
    };
    void run('Preparando projeto…', async () => {
      const controller = new AbortController();
      polling.current = controller;
      try {
        const snapshot = JSON.stringify(briefing);
        if (!project.current) project.current = await core.create(briefing);
        else if (briefingSnapshot.current !== snapshot) project.current = await core.edit(project.current, briefing);
        briefingSnapshot.current = snapshot;
        const current = project.current;
        let job = await core.queue(current, controller.signal);
        const deadline = Date.now() + 90000;
        setJobState(job.status);
        while (['queued', 'planning', 'rendering', 'validating'].includes(job.status)) {
          if (Date.now() >= deadline) throw Error('A geração continua em andamento. Tente consultar novamente.');
          await new Promise(resolve => setTimeout(resolve, 700));
          controller.signal.throwIfAborted();
          job = await core.status(current, job, controller.signal);
          setJobState(job.status);
        }
        if (job.status !== 'completed') throw Error(jobLabels[job.status]);
        const [url, spec] = await Promise.all([core.previewLink(current, job), core.spec(current, job)]);
        setSiteSummary(spec);
        setPreviewLink(url.full);
        setEmbeddedLink(url.embedded);
        setPreview(url.embedded);
      } finally {
        polling.current = undefined;
      }
    });
  }

  function restart() {
    void run('Encerrando sessão…', async () => {
      if (project.current) await core.remove(project.current);
      project.current = undefined;
      briefingSnapshot.current = '';
      await beatrice.remove(token);
      setToken('');
      setSession(undefined);
      setRetentionAccepted(false);
      setJobState(undefined);
      setPreviewLink('');
      setEmbeddedLink('');
      setSiteSummary(undefined);
      setPreview('');
      setEditing(undefined);
      setDraft('');
    });
  }

  return (
    <div className="briefing" id="beatrice">
      <div className="briefing-intro">
        <h2>{brand.assistantName}</h2>
        <p className="product-credit">Tecnologia da {brand.brandName}</p>
        <p>Responda a uma pergunta por vez. Ao final, você revisa suas respostas e pode gerar uma demonstração independente em página completa.</p>
        <p className="demo-note">
          {session?.mode === 'openai' ? 'Reformulação de perguntas disponível' : 'Modo demonstração disponível sem IA paga'}
        </p>
      </div>
      <div className="panel">
        <div className="panel-top">
          <span>Briefing de projeto</span>
          <span role="status">
            {(busy && jobState ? jobLabels[jobState] : busy) || (preview ? 'Demonstração' : field ? `Etapa ${step} de ${steps.length}`
              : session ? 'Revisão' : 'Briefing')}
          </span>
        </div>
        <div className="progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${session ? step / steps.length : 0})` }} />
        </div>
        {error && <p className="error" id="beatrice-error" role="alert">{error}</p>}
        {!session ? (
          <div className="question">
            <h3>Prepare o briefing do seu site.</h3>
            <p>São nove perguntas sobre seu negócio e a direção do site. Experimente com dados fictícios. A sessão dura uma hora e pode ser excluída a qualquer momento.</p>
            <button className="button" disabled={!!busy} onClick={() => void run('Abrindo sessão…', async () => {
              const { token, ...state } = await beatrice.start();
              setToken(token);
              setSession(state);
            })}>Começar briefing ↗</button>
          </div>
        ) : preview ? (
          <div className="question">
            <h3 ref={previewHeading} tabIndex={-1}>Sua demonstração</h3>
            {siteSummary && <details>
              <summary>Composição da versão</summary>
              <dl>
                <div><dt>Páginas</dt><dd>{siteSummary.pages.map(page => page.label).join(', ')}</dd></div>
                <div><dt>Seções</dt><dd>{siteSummary.site.sections.length}</dd></div>
                <div><dt>Paleta</dt><dd>{siteSummary.site.design_tokens.palette}</dd></div>
                <div><dt>Tipografia</dt><dd>{siteSummary.site.design_tokens.typography}</dd></div>
                {siteSummary.site.interactive_effects?.map(effect =>
                  <div key={effect.effect_id}><dt>Efeito</dt><dd>{effect.preset}</dd></div>)}
              </dl>
            </details>}
            <a className="button" href={previewLink} target="_blank" rel="noopener noreferrer">
              Abrir site completo ↗
            </a>
            <div className="panel-actions">
              <button className="text-button" aria-pressed={!narrow} onClick={() => setNarrow(false)}>Largura do painel</button>
              <button className="text-button" aria-pressed={narrow} onClick={() => setNarrow(true)}>Mobile</button>
            </div>
            <iframe className={narrow ? "preview-frame is-narrow" : "preview-frame"}
              title="Demonstração independente do site" sandbox="" src={preview} />
            <button className="text-button" onClick={() => setPreview('')}>← Voltar ao briefing</button>
          </div>
        ) : field ? (
          <form className="question" onSubmit={event => { event.preventDefault(); submit(); }}>
            <p className="caption">{editing ? "Editando resposta" : "Pergunta da Beatrice"}</p>
            <label htmlFor="answer">{editing ? fields[editing] : session.question}</label>
            <p id="answer-hint">Até 500 caracteres. {field === 'contact' || field === 'references'
              ? 'Você pode responder «a definir».' : 'Use dados fictícios para experimentar.'}</p>
            <textarea ref={answer} id="answer" value={draft} rows={3} maxLength={500}
              disabled={!!busy} aria-invalid={!!error}
              aria-describedby={error ? 'answer-hint beatrice-error' : 'answer-hint'}
              onChange={event => { setDraft(event.target.value); setError(''); }} />
            <div className="panel-actions">
              {editing ? <button className="text-button" type="button" disabled={!!busy} onClick={() => {
                setEditing(undefined);
                setDraft('');
                setError('');
              }}>Cancelar edição</button> : step > 1
                ? <button className="text-button" type="button" disabled={!!busy}
                    onClick={() => edit(steps[step - 2])}>← Voltar</button> : <span />}
              <button className="button" type="submit" disabled={!!busy}>{editing ? 'Salvar resposta' : 'Continuar ↗'}</button>
            </div>
          </form>
        ) : (
          <div className="question summary">
            <h3 ref={review} tabIndex={-1}>Seu briefing, em resumo.</h3>
            <p>Revise as respostas antes de gerar a demonstração.</p>
            {session.selection && (
              <div>
                <p><strong>{categories[session.selection.category]}</strong> · Tema {session.selection.theme}</p>
                {session.selection.generic_fallback && <p>Estrutura genérica para o segmento informado.</p>}
                {session.selection.supported_features.length > 0 && (
                  <p>Na prévia: {session.selection.supported_features.map(key => featureNames[key] ?? key).join(', ')}.</p>
                )}
                {session.selection.unavailable_features.length > 0 && (
                  <p>Indisponíveis nesta versão: {session.selection.unavailable_features.join(', ')}.</p>
                )}
              </div>
            )}
            <dl>
              {steps.map(key => (
                <div key={key}>
                  <dt>{fields[key]}</dt>
                  <dd>{session.briefing.confirmed[key] ?? session.briefing.preferences[key] ?? 'A definir'}</dd>
                  <button className="text-button" disabled={!!busy} aria-label={`Editar: ${fields[key]}`}
                    onClick={() => edit(key)}>Editar</button>
                </div>
              ))}
            </dl>
            <label>
              <input type="checkbox" checked={retentionAccepted} disabled={!!busy}
                onChange={event => setRetentionAccepted(event.target.checked)} />
              {' '}Autorizo guardar o briefing fictício e a demonstração por até 24 horas.
            </label>
            <div className="panel-actions review-actions">
              {previewLink && <button className="text-button" type="button" onClick={() => setPreview(embeddedLink)}>
                Abrir demonstração no painel
              </button>}
              <button className="button" disabled={!!busy || !retentionAccepted} onClick={generate}>
                Gerar demonstração ↗
              </button>
            </div>
          </div>
        )}
        {session && (
          <div className="panel-actions">
            <button className="text-button" disabled={!!busy} onClick={restart}>Excluir sessão e recomeçar</button>
          </div>
        )}
      </div>
    </div>
  );
}
