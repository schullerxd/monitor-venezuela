'use client';

import { useEffect, useState } from 'react';
import { formatDate, formatDateTime, formatPercent, formatUsd } from '@/lib/format';
import type { Market, PolymarketData } from '@/lib/types';
import { HorizontalBars } from './HorizontalBars';
import { Card, Filters, SectionHeader, Sources, Subheading } from './ui';

const STALE_HOURS = 24;
const CHART_LIMIT = 8;
const SORTS = [
  { id: 'volumen', label: 'Mayor volumen' },
  { id: 'probabilidad', label: 'Mayor probabilidad' },
  { id: 'cierre', label: 'Cierre más próximo' },
];

const compare: Record<string, (a: Market, b: Market) => number> = {
  volumen: (a, b) => b.volumeUsd - a.volumeUsd,
  probabilidad: (a, b) => b.yes - a.yes,
  cierre: (a, b) => (a.endDate ?? '9999').localeCompare(b.endDate ?? '9999'),
};

export function MarketsSection({ data }: { data: PolymarketData }) {
  const [sort, setSort] = useState('volumen');
  const [stale, setStale] = useState(false);
  const { updatedAt, source } = data;

  // La antigüedad depende del reloj del visitante, no del momento de compilar.
  useEffect(() => {
    setStale(updatedAt !== null && Date.now() - Date.parse(updatedAt) > STALE_HOURS * 3_600_000);
  }, [updatedAt]);

  const header = (
    <SectionHeader
      id="mercados"
      title="Mercados de predicción"
      summary="Probabilidades implícitas en los precios de Polymarket, consultadas cada seis horas. Reflejan apuestas de sus usuarios, no encuestas ni pronósticos oficiales. Las preguntas se muestran en su idioma original."
    />
  );

  if (updatedAt === null || data.markets.length === 0) {
    return (
      <>
        {header}
        <Card>
          <p>Todavía no hay datos de mercados. Aparecerán tras la próxima actualización automática.</p>
          <p className="mt-2 text-sm">
            <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">
              Ver mercados sobre Venezuela en Polymarket
            </a>
          </p>
        </Card>
      </>
    );
  }

  const markets = [...data.markets].sort(compare[sort]);
  // Las más cercanas al 50 %: un gráfico de valores en 0 % o 99 % no informa.
  const open = [...data.markets]
    .sort((a, b) => Math.abs(a.yes - 50) - Math.abs(b.yes - 50))
    .slice(0, CHART_LIMIT)
    .sort(compare.probabilidad);

  return (
    <>
      {header}
      {stale && (
        <p role="status" className="mb-6 rounded-lg bg-warn-bg px-4 py-3 text-sm text-warn-ink">
          Estos datos son del {formatDateTime(updatedAt)}. La última actualización automática no se completó; consulta
          Polymarket para ver los precios actuales.
        </p>
      )}
      <Card>
        <h3 className="text-xl font-semibold">Las preguntas más abiertas</h3>
        <p className="mt-1 mb-2 text-sm text-muted">Probabilidad de «Sí» en las {open.length} preguntas más cercanas al 50 %</p>
        <HorizontalBars
          items={open.map((m) => ({ name: m.question, value: m.yes }))}
          format={formatPercent}
          measure="Sí"
          max={100}
          label="Probabilidad de Sí en las preguntas más cercanas al 50 %. Los valores aparecen en las tarjetas siguientes."
        />
        <Sources sources={[source]} updated={formatDateTime(updatedAt)} />
      </Card>

      <Subheading>Preguntas activas</Subheading>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Cada mercado se resuelve con sus propias reglas. Por eso «leader» y «de facto leader» pueden dar resultados
        opuestos: conviene leer las condiciones en Polymarket antes de interpretar el porcentaje.
      </p>
      <div className="-mx-4 mb-4 overflow-x-auto px-4 py-1">
        <Filters label="Ordenar mercados" options={SORTS} value={sort} onChange={setSort} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {markets.map((m) => (
          <Card key={m.id}>
            <h4 lang="en" className="font-semibold text-pretty">{m.question}</h4>
            <div className="mt-4 flex justify-between text-sm">
              <span>Sí <strong className="text-lg">{formatPercent(m.yes)}</strong></span>
              <span>No <strong className="text-lg">{formatPercent(m.no)}</strong></span>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-track">
              <div className="h-full rounded-full bg-accent" style={{ width: `${m.yes}%` }} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-muted">Volumen</dt>
                <dd>{formatUsd(m.volumeUsd)}</dd>
              </div>
              <div>
                <dt className="text-muted">Cierre</dt>
                <dd>{m.endDate ? formatDate(m.endDate) : 'Sin fecha'}</dd>
              </div>
            </dl>
            <Sources sources={[{ ...source, name: 'Ver en Polymarket', url: m.url }]} updated={formatDateTime(updatedAt)} />
          </Card>
        ))}
      </div>
    </>
  );
}
