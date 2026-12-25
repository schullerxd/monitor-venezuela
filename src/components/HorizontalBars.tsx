'use client';

import { useEffect, useState } from 'react';
import { Bar, BarChart, LabelList, ResponsiveContainer, Text, Tooltip, XAxis, YAxis } from 'recharts';

interface Props {
  items: { name: string; value: number }[];
  format: (value: number) => string;
  /** Nombre de la magnitud, para el tooltip. */
  measure: string;
  label: string;
  max?: number;
}

const LINE = 16;
const CHAR_WIDTH = 7; // ancho medio aproximado a 13 px

export function HorizontalBars({ items, format, measure, label, max }: Props) {
  // Recharts mide el DOM: se monta en el navegador y se reserva la altura.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [width, setWidth] = useState(0);
  const longest = Math.max(...items.map((i) => i.name.length));
  // En pantallas estrechas los nombres largos ocupan varias líneas.
  const lines = width > 0 ? Math.min(4, Math.ceil((longest * CHAR_WIDTH) / width)) : 1;
  const row = 36 + lines * LINE;
  const height = items.length * row + lines * LINE;

  return (
    <div role="img" aria-label={label} style={{ height }}>
      {mounted && (
        <ResponsiveContainer width="100%" height="100%" onResize={(w) => setWidth(w)}>
          <BarChart data={items} layout="vertical" margin={{ top: lines * LINE, right: 60, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <XAxis type="number" hide domain={[0, max ?? 'dataMax']} />
            <YAxis type="category" dataKey="name" hide />
            <Tooltip
              cursor={{ fill: 'var(--track)', opacity: 0.4 }}
              formatter={(value) => [format(Number(value)), measure]}
              contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 6, fontSize: 13 }}
              labelStyle={{ color: 'var(--ink)', fontWeight: 600, whiteSpace: 'normal' }}
              itemStyle={{ color: 'var(--ink)' }}
              wrapperStyle={{ maxWidth: 280, zIndex: 5 }}
            />
            <Bar dataKey="value" fill="var(--accent)" barSize={14} radius={[0, 4, 4, 0]} minPointSize={2} isAnimationActive={false}>
              {/* El nombre va sobre la barra: cabe entero también en móvil. */}
              <LabelList
                dataKey="name"
                content={({ x, y, value }) => (
                  <Text x={Number(x)} y={Number(y) - 6} width={width || undefined} verticalAnchor="end" lineHeight={LINE} fill="var(--ink)" fontSize={13}>
                    {String(value)}
                  </Text>
                )}
              />
              <LabelList
                dataKey="value"
                position="right"
                fill="var(--ink)"
                fontSize={13}
                fontWeight={600}
                formatter={(v) => format(Number(v))}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
