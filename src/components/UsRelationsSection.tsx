import type { UsRelationsData } from '@/lib/types';
import { Licenses } from './Licenses';
import { Timeline } from './Timeline';
import { InfoCard, SectionHeader, Subheading } from './ui';

export function UsRelationsSection({ data }: { data: UsRelationsData }) {
  return (
    <>
      <SectionHeader id="eeuu" title="Relación con Estados Unidos" summary={data.summary} />
      <Subheading>Estado de las sanciones</Subheading>
      <div className="grid gap-4 md:grid-cols-3">
        {data.sanctions.map((s) => (
          <InfoCard key={s.id} title={s.name} {...s} />
        ))}
      </div>
      <Subheading>Licencias generales de la OFAC</Subheading>
      <Licenses licenses={data.licenses} />
      <Subheading>Cronología bilateral</Subheading>
      <Timeline events={data.timeline} label="Filtrar cronología bilateral" />
    </>
  );
}
