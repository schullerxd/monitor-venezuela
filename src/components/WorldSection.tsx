'use client';

import { useState } from 'react';
import { formatDate } from '@/lib/format';
import type { WorldData } from '@/lib/types';
import { Globe } from './Globe';
import { Filters, SectionHeader, Sources, Status } from './ui';

const ALL = 'Todas';

export function WorldSection({ data }: { data: WorldData }) {
  const [region, setRegion] = useState(ALL);
  const [selectedId, setSelectedId] = useState(data.countries[0].id);
  const selected = data.countries.find((c) => c.id === selectedId) ?? data.countries[0];
  const regions = [ALL, ...new Set(data.countries.map((c) => c.region))];
  const visible = data.countries
    .filter((c) => region === ALL || c.region === region)
    .sort((a, b) => data.names[a.id].localeCompare(data.names[b.id], 'es'));

  return (
    <>
      <SectionHeader id="mundo" title="Tensiones en el mundo" summary={data.summary} />

      <div className="-mx-4 mb-3 overflow-x-auto px-4 py-1">
        <Filters label="Filtrar países por región" options={regions.map((r) => ({ id: r, label: r }))} value={region} onChange={setRegion} />
      </div>
      <div role="group" aria-label="Elegir país" className="mb-6 flex flex-wrap gap-1.5">
        {visible.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === selected.id}
            onClick={() => setSelectedId(c.id)}
            className="rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm hover:border-muted aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-page"
          >
            {data.names[c.id]}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <Globe data={data} selected={selected} onSelect={setSelectedId} />

        <article aria-live="polite" className="min-w-0">
          <h3 className="text-2xl font-semibold">{data.names[selected.id]}</h3>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Status>{selected.type}</Status>
            {!selected.attributed && <Status>Autoría sin confirmar</Status>}
            <time dateTime={selected.date}>{formatDate(selected.date)}</time>
          </p>
          <h4 className="mt-4 text-lg font-semibold text-balance">{selected.title}</h4>
          <p className="mt-2 text-sm leading-relaxed">{selected.summary}</p>

          {!selected.attributed && (
            <p className="mt-3 border-l-2 border-line pl-3 text-sm text-muted">
              No está confirmado quién lo hizo. El mapa resalta el país de la noticia, sin unirlo con otros.
            </p>
          )}

          <PartyList
            title="Afectados"
            color="var(--affected)"
            items={selected.affected.map((a) => ({ name: data.names[a.country], text: a.how }))}
          />
          <PartyList
            title="Beneficiados"
            color="var(--beneficiary)"
            empty="No identificamos un país claramente beneficiado."
            items={selected.beneficiaries.map((b) => ({
              name: data.names[b.country],
              text: b.why,
              note: b.inferred ? 'Deducción nuestra' : undefined,
            }))}
          />
          <Sources sources={selected.sources} updated={formatDate(selected.updatedAt)} />
        </article>
      </div>

      <details className="mt-8 max-w-3xl text-sm text-muted">
        <summary className="font-medium text-ink">Cómo elegimos la noticia de cada país</summary>
        <div className="mt-2 space-y-2 leading-relaxed">
          <p>
            Buscamos hechos de los últimos 3 meses y damos prioridad a los dirigidos a otro país. Entre ellos,
            el uso de la fuerza pesa más que la presión militar, económica o diplomática. A igual gravedad,
            mostramos el más reciente. Es una selección editorial, no una lista completa, y no juzga si la
            acción estaba justificada.
          </p>
          <p>
            Las líneas del mapa unen a quien actúa con los países a los que afecta directamente. Si no está
            confirmado quién lo hizo, no hay líneas: solo se resalta el país de la noticia. Los beneficiados
            nunca llevan línea, porque una ventaja no implica relación con el hecho.
          </p>
          <p>
            «Beneficiado» significa que el país obtiene alguna ventaja, no que haya participado. «Deducción
            nuestra» marca las ventajas que no afirma una fuente.
          </p>
          <p>Fronteras de Natural Earth, según el control de hecho. No expresan una posición sobre territorios en disputa.</p>
        </div>
      </details>
    </>
  );
}

function PartyList(props: {
  title: string;
  color: string;
  empty?: string;
  items: { name: string; text: string; note?: string }[];
}) {
  return (
    <section className="mt-5">
      <h5 className="flex items-center gap-2 font-semibold">
        <span aria-hidden="true" className="size-3 rounded-full" style={{ background: props.color }} />
        {props.title}
      </h5>
      {props.items.length === 0 && <p className="mt-1.5 text-sm text-muted">{props.empty}</p>}
      <ul className="mt-1.5 space-y-1.5 text-sm leading-relaxed">
        {props.items.map((i) => (
          <li key={i.name}>
            <span className="font-medium">{i.name}:</span> {i.text}
            {i.note && <span className="text-muted"> ({i.note})</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
