import { Dashboard } from '@/components/Dashboard';
import { DebtSection } from '@/components/DebtSection';
import { MarketsSection } from '@/components/MarketsSection';
import { PoliticsSection } from '@/components/PoliticsSection';
import { ThemeToggle } from '@/components/ThemeToggle';
import { UsRelationsSection } from '@/components/UsRelationsSection';
import { WorldSection } from '@/components/WorldSection';
import { debt, politics, polymarket, usRelations, world } from '@/lib/data';

export default function Page() {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-start justify-between gap-6 px-4 pt-8 pb-6 sm:px-6 sm:pt-12">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Monitor Venezuela</h1>
          <p className="mt-3 max-w-2xl text-lg text-pretty text-muted">
            Política, deuda, mercados de predicción, relación con Estados Unidos y un globo de
            conflictos internacionales. Cada dato enlaza a su fuente e indica cuándo se revisó.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Dashboard
        sections={[
          { id: 'politica', label: 'Política', content: <PoliticsSection data={politics} /> },
          { id: 'deuda', label: 'Deuda y economía', content: <DebtSection data={debt} /> },
          { id: 'mercados', label: 'Mercados', content: <MarketsSection data={polymarket} /> },
          { id: 'eeuu', label: 'Estados Unidos', content: <UsRelationsSection data={usRelations} /> },
          { id: 'mundo', label: 'Mundo', content: <WorldSection data={world} /> },
        ]}
      />

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl space-y-2 px-4 py-8 text-sm text-muted sm:px-6">
          <p>
            Las etiquetas «oficial», «prensa», «análisis», «mercado» y «parte interesada» indican el
            tipo de fuente. Una fuente oficial expresa la posición de quien la emite.
          </p>
          <p>Contenido informativo. No constituye asesoría legal ni financiera.</p>
        </div>
      </footer>
    </>
  );
}
