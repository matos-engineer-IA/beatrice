export const fields = {
  business: 'Nome do negócio',
  segment: 'Segmento',
  services: 'Produtos, serviços ou soluções',
  audience: 'Público-alvo',
  objective: 'Objetivo do site',
  visual: 'Preferências visuais',
  features: 'Funcionalidades desejadas',
  references: 'Referências',
  contact: 'Canal de contato',
} as const;

export type Field = keyof typeof fields;
type Answers = Partial<Record<Field, string>>;
export type Session = {
  mode: 'demo' | 'openai';
  answers: Answers;
  field: Field | null;
  question: string | null;
  prototype: 'none' | 'ready';
  creative_available?: boolean;
  generation?: { mode: 'deterministic' | 'openai' | 'fallback'; reason?: string | null } | null;
  selection?: {
    category: 'commerce' | 'services' | 'institutional';
    template_id: string;
    theme: string;
    supported_features: string[];
    unavailable_features: string[];
    generic_fallback: boolean;
  } | null;
  briefing: { confirmed: Answers; preferences: Answers; unknown: Field[] };
};

const origin = process.env.NEXT_PUBLIC_BEATRICE_API_URL || 'http://localhost:8000';

async function request(path: string, method = 'GET', token?: string, payload?: unknown, core = false, signal?: AbortSignal) {
  const response = await fetch(`${origin}/api/v1/${core ? '' : 'beatrice/'}${path}`, {
    method,
    cache: 'no-store',
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000),
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(payload ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  });
  if (method === 'DELETE' && response.status === 404) return response;
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(typeof error?.detail === 'string' ? error.detail : 'Não foi possível concluir a operação.');
  }
  return response;
}

export const beatrice = {
  start: async (): Promise<Session & { token: string }> =>
    (await request('sessions', 'POST')).json(),
  answer: async (token: string, field: Field, text: string): Promise<Session> =>
    (await request('messages', 'POST', token, { field, text })).json(),
  generate: async (token: string, creativeAi = false): Promise<Session> =>
    (await request('prototype', 'POST', token, { creative_ai: creativeAi })).json(),
  previewLink: async (token: string): Promise<string> => {
    const { path } = await (await request('preview-link', 'POST', token)).json();
    return origin + path;
  },
  preview: async (token: string) => (await request('preview', 'GET', token)).text(),
  remove: async (token: string) => { await request('session', 'DELETE', token); },
};

type CoreProject = { id: string; token: string; revision: number };
export type CoreState = 'queued' | 'planning' | 'rendering' | 'validating' | 'completed' | 'failed' | 'cancelled';
type CoreJob = { id: string; status: CoreState };
export type CoreSiteSummary = {
  site: {
    design_tokens: { palette: string; typography: string };
    sections: string[];
    interactive_effects?: { effect_id: string; preset: string }[];
  };
  pages: { label: string }[];
};

export const core = {
  async create(briefing: Answers): Promise<CoreProject> {
    return (await request('projects', 'POST', undefined, { briefing, retention_accepted: true }, true)).json();
  },
  async edit(project: CoreProject, briefing: Answers): Promise<CoreProject> {
    const updated = await (await request(`projects/${project.id}/briefing`, 'PATCH', project.token,
      { briefing, revision: project.revision }, true)).json();
    return { ...project, revision: updated.revision };
  },
  async queue(project: CoreProject, signal: AbortSignal): Promise<CoreJob> {
    return (await request(`projects/${project.id}/generations`, 'POST', project.token,
      { personalize: false }, true, signal)).json();
  },
  async status(project: CoreProject, job: CoreJob, signal: AbortSignal): Promise<CoreJob> {
    return (await request(`projects/${project.id}/jobs/${job.id}`, 'GET', project.token,
      undefined, true, signal)).json();
  },
  async spec(project: CoreProject, job: CoreJob): Promise<CoreSiteSummary> {
    return (await request(`projects/${project.id}/versions/${job.id}/site-spec`, 'GET', project.token,
      undefined, true)).json();
  },
  async previewLink(project: CoreProject, job: CoreJob): Promise<{ full: string; embedded: string }> {
    const { path, embedded_path } = await (await request(`projects/${project.id}/versions/${job.id}/preview-link`,
      'POST', project.token, undefined, true)).json();
    return { full: origin + path, embedded: origin + embedded_path };
  },
  async remove(project: CoreProject) {
    await request(`projects/${project.id}`, 'DELETE', project.token, undefined, true);
  },
};
