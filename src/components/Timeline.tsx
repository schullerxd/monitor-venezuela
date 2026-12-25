'use client';

import { useState } from 'react';
import { formatDate } from '@/lib/format';
import type { TimelineEvent } from '@/lib/types';
import { PhotoFigure } from './PhotoFigure';
import { Filters, Sources } from './ui';

const ALL = 'Todos';

export function Timeline({ events, label }: { events: TimelineEvent[]; label: string }) {
  const [category, setCategory] = useState(ALL);
  const categories = [ALL, ...new Set(events.map((e) => e.category))];
  const visible = events
    .filter((e) => category === ALL || e.category === category)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <div className="-mx-4 mb-4 overflow-x-auto px-4 py-1">
        <Filters label={label} options={categories.map((c) => ({ id: c, label: c }))} value={category} onChange={setCategory} />
      </div>
      <ol className="border-l border-line">
        {visible.map((e, i) => (
          <li key={e.id} className="relative pl-6">
            <span aria-hidden="true" className="absolute top-5 -left-[5px] size-2.5 rounded-full bg-accent ring-4 ring-page" />
            {/* El evento más reciente se muestra abierto. */}
            <details open={i === 0} className="group border-b border-line py-3.5">
              <summary className="flex list-none items-baseline gap-4 [&::-webkit-details-marker]:hidden">
                <span className="flex min-w-0 flex-1 flex-col gap-x-4 sm:flex-row sm:items-baseline">
                  <time dateTime={e.date} className="w-28 shrink-0 text-sm text-muted">{formatDate(e.date)}</time>
                  <span className="font-medium">{e.title}</span>
                </span>
                <span className="hidden text-xs text-muted sm:inline">{e.category}</span>
                <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-2 max-w-3xl sm:pl-32">
                <p className="text-sm leading-relaxed">{e.summary}</p>
                {e.image && <PhotoFigure photo={e.image} />}
                <Sources sources={e.sources} updated={formatDate(e.updatedAt)} />
              </div>
            </details>
          </li>
        ))}
      </ol>
    </>
  );
}
