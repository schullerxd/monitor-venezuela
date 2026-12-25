'use client';

import { useState } from 'react';
import { formatBillions, formatDate, formatPercent } from '@/lib/format';
import type { DebtChartData } from '@/lib/types';
import { HorizontalBars } from './HorizontalBars';
import { Card, Filters, Sources } from './ui';

export function DebtChart({ charts }: { charts: DebtChartData[] }) {
  const [id, setId] = useState(charts[0].id);
  const chart = charts.find((c) => c.id === id) ?? charts[0];
  const total = chart.items.reduce((sum, i) => sum + i.value, 0);

  return (
    <Card>
      <div className="-mx-2 overflow-x-auto px-2 py-1">
        <Filters label="Desglose de la deuda" options={charts} value={chart.id} onChange={setId} />
      </div>
      <p className="mt-3 mb-2 text-sm text-muted">Miles de millones de USD</p>
      <HorizontalBars items={chart.items} format={formatBillions} measure="Miles de millones de USD" label={`${chart.label}, en miles de millones de USD. Valores en la tabla siguiente.`} />
      <details className="mt-4 text-sm">
        <summary className="text-accent">Ver datos en tabla</summary>
        <table className="mt-2 w-full max-w-xl text-left">
          <thead className="text-muted">
            <tr>
              <th className="py-1.5 font-medium">Concepto</th>
              <th className="py-1.5 text-right font-medium">Miles de M USD</th>
              <th className="py-1.5 text-right font-medium">Del desglose</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {chart.items.map((i) => (
              <tr key={i.name} className="border-t border-line">
                <td className="py-1.5">{i.name}</td>
                <td className="py-1.5 text-right">{formatBillions(i.value)}</td>
                <td className="py-1.5 text-right">{formatPercent((i.value / total) * 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <p className="mt-3 text-sm text-muted">{chart.note}</p>
      <Sources sources={chart.sources} updated={formatDate(chart.updatedAt)} />
    </Card>
  );
}
