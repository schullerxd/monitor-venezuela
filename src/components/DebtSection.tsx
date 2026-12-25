import { formatDate } from '@/lib/format';
import type { DebtData } from '@/lib/types';
import { DebtChart } from './DebtChart';
import { Card, InfoCard, SectionHeader, Sources, Subheading } from './ui';

export function DebtSection({ data }: { data: DebtData }) {
  return (
    <>
      <SectionHeader id="deuda" title="Deuda externa y economía" summary={data.summary} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.indicators.map((i) => (
          <Card key={i.id}>
            <h3 className="font-sans text-sm text-muted">{i.label}</h3>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-balance">{i.value}</p>
            <p className="mt-2 text-sm leading-relaxed">{i.note}</p>
            <Sources sources={i.sources} updated={formatDate(i.updatedAt)} />
          </Card>
        ))}
      </div>
      <Subheading>Composición de la deuda</Subheading>
      <DebtChart charts={data.charts} />
      <Subheading>Estatus de los bonos</Subheading>
      <div className="grid gap-4 md:grid-cols-3">
        {data.bonds.map((b) => (
          <InfoCard key={b.id} title={b.name} subtitle={b.amount} {...b} />
        ))}
      </div>
      <Subheading>Procesos legales: caso CITGO</Subheading>
      <div className="grid gap-4 md:grid-cols-3">
        {data.legal.map((l) => (
          <InfoCard key={l.id} title={l.name} subtitle={l.court} {...l} />
        ))}
      </div>
    </>
  );
}
