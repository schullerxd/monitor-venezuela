import type { PoliticsData } from '@/lib/types';
import { Timeline } from './Timeline';
import { InfoCard, SectionHeader, Subheading } from './ui';

export function PoliticsSection({ data }: { data: PoliticsData }) {
  return (
    <>
      <SectionHeader id="politica" title="Panorama político" summary={data.summary} />
      <Subheading>Línea de tiempo</Subheading>
      <Timeline events={data.timeline} label="Filtrar eventos políticos" />
      <Subheading>Actores institucionales</Subheading>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.actors.map((a) => (
          <InfoCard key={a.id} title={a.name} subtitle={a.holder} {...a} />
        ))}
      </div>
      <Subheading>Estatus diplomático e internacional</Subheading>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.diplomacy.map((d) => (
          <InfoCard key={d.id} title={d.counterpart} {...d} />
        ))}
      </div>
    </>
  );
}
