'use client';

import { useState } from 'react';
import { formatDate } from '@/lib/format';
import type { UsRelationsData } from '@/lib/types';
import { Card, Filters, Sources } from './ui';

const ALL = 'Todas';

export function Licenses({ licenses }: { licenses: UsRelationsData['licenses'] }) {
  const [sector, setSector] = useState(ALL);
  const sectors = [ALL, ...new Set(licenses.map((l) => l.sector))];
  const visible = licenses
    .filter((l) => sector === ALL || l.sector === sector)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  return (
    <>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        Selección resumida, no exhaustiva. El texto de cada licencia en el sitio de la OFAC es el único válido.
      </p>
      <div className="-mx-4 mb-4 overflow-x-auto px-4 py-1">
        <Filters label="Filtrar licencias por sector" options={sectors.map((s) => ({ id: s, label: s }))} value={sector} onChange={setSector} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((l) => (
          <Card key={l.number}>
            <p className="text-sm text-muted">Licencia {l.number}, emitida el {formatDate(l.issuedAt)}</p>
            <h4 className="mt-1 font-semibold">{l.title}</h4>
            <p className="mt-2 text-sm leading-relaxed">{l.summary}</p>
            <Sources sources={l.sources} updated={formatDate(l.updatedAt)} />
          </Card>
        ))}
      </div>
    </>
  );
}
