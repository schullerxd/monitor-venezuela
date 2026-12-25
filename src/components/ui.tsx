import type { ReactNode } from 'react';
import { formatDate } from '@/lib/format';
import type { Source } from '@/lib/types';

export function SectionHeader({ id, title, summary }: { id: string; title: string; summary: string }) {
  return (
    <header className="mb-8">
      <h2 id={`${id}-titulo`} className="text-3xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 max-w-3xl text-pretty text-muted">{summary}</p>
    </header>
  );
}

export function Subheading({ children }: { children: ReactNode }) {
  return <h3 className="mt-10 mb-4 text-xl font-semibold">{children}</h3>;
}

export function Card({ children }: { children: ReactNode }) {
  return <article className="flex min-w-0 flex-col rounded-lg border border-line bg-surface p-5">{children}</article>;
}

export function Status({ children }: { children: ReactNode }) {
  return <span className="rounded border border-line px-1.5 py-0.5 text-xs font-medium text-ink">{children}</span>;
}

export function Sources({ sources, updated }: { sources: Source[]; updated: string }) {
  return (
    <div className="mt-auto pt-4 text-xs leading-5 text-muted">
      <p>
        Fuente:{' '}
        {sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ' · '}
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-words text-accent underline underline-offset-2">
              {s.name}
            </a>{' '}
            ({s.type})
          </span>
        ))}
      </p>
      <p>Actualizado: {updated}</p>
    </div>
  );
}

/** Tarjeta de estado: actores, bonos, procesos legales y sanciones. */
export function InfoCard(props: {
  title: string;
  subtitle?: string;
  status: string;
  summary: string;
  sources: Source[];
  updatedAt: string;
}) {
  return (
    <Card>
      <h4 className="font-semibold">{props.title}</h4>
      {props.subtitle && <p className="mt-0.5 text-sm text-muted">{props.subtitle}</p>}
      <p className="mt-2"><Status>{props.status}</Status></p>
      <p className="mt-3 text-sm leading-relaxed">{props.summary}</p>
      <Sources sources={props.sources} updated={formatDate(props.updatedAt)} />
    </Card>
  );
}

export function Filters(props: {
  label: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div role="group" aria-label={props.label} className="flex w-max gap-1.5">
      {props.options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={props.value === o.id}
          onClick={() => props.onChange(o.id)}
          className="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-page"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
