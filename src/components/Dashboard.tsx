'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Filters } from './ui';

interface Section {
  id: string;
  label: string;
  content: ReactNode;
}

const ALL = 'todo';

export function Dashboard({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(ALL);

  // El filtro vive en la URL (#deuda), así se puede compartir una sección.
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.slice(1);
      setActive(sections.some((s) => s.id === hash) ? hash : ALL);
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [sections]);

  function select(id: string) {
    setActive(id);
    const { pathname, search } = window.location;
    window.history.replaceState(null, '', id === ALL ? pathname + search : `#${id}`);
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <nav aria-label="Secciones" className="sticky top-0 z-10 border-y border-line bg-page">
        <div className="mx-auto max-w-6xl overflow-x-auto px-4 py-2.5 sm:px-6">
          <Filters
            label="Filtrar por sección"
            options={[{ id: ALL, label: 'Todo' }, ...sections]}
            value={active}
            onChange={select}
          />
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {sections
          .filter((s) => active === ALL || active === s.id)
          .map((s) => (
            <section key={s.id} aria-labelledby={`${s.id}-titulo`} className="border-b border-line py-12 last:border-0">
              {s.content}
            </section>
          ))}
      </main>
    </>
  );
}
