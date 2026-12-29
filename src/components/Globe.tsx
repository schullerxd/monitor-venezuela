'use client';

import { geoArea, geoCentroid, geoDistance, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from 'geojson';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { WorldCountry, WorldData } from '@/lib/types';

type Point = [number, number];

const SIZE = 600;
const RADIUS = 290;
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;
const MAX_TILT = 75;
const START: Point = [-70, 15];

/** Centro del polígono mayor: el de Francia, por ejemplo, no debe desplazarse por la Guayana. */
function mainCentroid(f: Feature<Geometry>): Point {
  const g = f.geometry as Polygon | MultiPolygon;
  if (g.type === 'Polygon') return geoCentroid(g);
  const parts = g.coordinates.map((coordinates): Polygon => ({ type: 'Polygon', coordinates }));
  return geoCentroid(parts.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a)));
}

/** Coloca cada nombre sobre su punto y, si pisa a otro, prueba debajo y a los lados. */
function placeLabels(items: { id: string; x: number; y: number; text: string }[]) {
  const placed: { id: string; text: string; x: number; y: number; width: number }[] = [];
  for (const { id, text, x, y } of items) {
    const width = text.length * 11 + 8;
    const options = [[0, -12], [0, 28], [width / 2 + 12, 7], [-width / 2 - 12, 7]].map(([dx, dy]) => ({
      id,
      text,
      width,
      x: clamp(x + dx, width / 2, SIZE - width / 2),
      y: clamp(y + dy, 24, SIZE - 8),
    }));
    const free = options.find((o) => placed.every((q) => Math.abs(o.x - q.x) > (o.width + q.width) / 2 || Math.abs(o.y - q.y) > 22));
    placed.push(free ?? options[0]);
  }
  return placed;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function Globe({ data, selected, onSelect }: {
  data: WorldData;
  selected: WorldCountry;
  onSelect: (id: string) => void;
}) {
  const [features, setFeatures] = useState<Feature<Geometry>[]>([]);
  const [failed, setFailed] = useState(false);
  const [center, setCenter] = useState<Point>(START);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [hovered, setHovered] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const frame = useRef(0);
  const centerRef = useRef(center);
  const zoomRef = useRef(zoom);
  const drag = useRef<{ x: number; y: number; center: Point; moved: boolean } | null>(null);

  // El mapa va en un archivo aparte para no retrasar la carga de la página.
  useEffect(() => {
    let active = true;
    import('world-atlas/countries-110m.json')
      .then((module) => {
        const topology = module.default as unknown as Topology<{ countries: GeometryCollection }>;
        const world = feature(topology, topology.objects.countries) as FeatureCollection;
        if (active) setFeatures(world.features);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const points = useMemo(
    () => new Map(features.filter((f) => data.names[String(f.id)]).map((f) => [String(f.id), mainCentroid(f)])),
    [features, data.names],
  );
  const tracked = useMemo(() => new Set(data.countries.map((c) => c.id)), [data.countries]);

  const roles = useMemo(() => {
    const map = new Map<string, string>();
    selected.beneficiaries.forEach((b) => map.set(b.country, 'var(--beneficiary)'));
    selected.affected.forEach((a) => map.set(a.country, 'var(--affected)'));
    map.set(selected.id, 'var(--actor)');
    return map;
  }, [selected]);

  function moveTo(point: Point) {
    const next: Point = [point[0], clamp(point[1], -MAX_TILT, MAX_TILT)];
    centerRef.current = next;
    setCenter(next);
  }

  function zoomTo(value: number) {
    zoomRef.current = clamp(value, MIN_ZOOM, MAX_ZOOM);
    setZoom(zoomRef.current);
  }

  // Al elegir un país, el globo gira hasta dejarlo a la vista junto con los demás implicados,
  // y se acerca si todos están próximos entre sí.
  useEffect(() => {
    const origin = points.get(selected.id);
    if (!origin) return;
    const involved = [...roles.keys()].map((id) => points.get(id)).filter((p) => p !== undefined);
    const middle = geoCentroid({ type: 'MultiPoint', coordinates: involved });
    const target = geoInterpolate(origin, middle)(0.7);
    const spread = Math.max(0.035, ...involved.map((p) => geoDistance(p, target)));
    const fromZoom = zoomRef.current;
    const toZoom = clamp(0.25 / Math.sin(Math.min(spread, Math.PI / 2)), MIN_ZOOM, MAX_ZOOM);
    const path = geoInterpolate(centerRef.current, target);
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 800;
    const start = performance.now();
    const step = (now: number) => {
      const t = duration ? clamp((now - start) / duration, 0, 1) : 1;
      const eased = 1 - (1 - t) ** 3;
      moveTo(path(eased));
      zoomTo(fromZoom + (toZoom - fromZoom) * eased);
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [selected.id, roles, points]);

  const projection = geoOrthographic()
    .translate([SIZE / 2, SIZE / 2])
    .scale(RADIUS * zoom)
    .rotate([-center[0], -center[1]])
    .clipAngle(90);
  const path = geoPath(projection).digits(1);
  const isVisible = (p: Point) => geoDistance(p, center) < Math.PI / 2 - 0.05;

  function onPointerDown(e: PointerEvent) {
    cancelAnimationFrame(frame.current);
    drag.current = { x: e.clientX, y: e.clientY, center: centerRef.current, moved: false };
  }

  function onPointerMove(e: PointerEvent) {
    const d = drag.current;
    if (!d || !svg.current) return;
    if (e.buttons === 0) {
      drag.current = null;
      return;
    }
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      d.moved = true;
      svg.current.setPointerCapture(e.pointerId);
    }
    const degrees = (180 / Math.PI) * (SIZE / svg.current.clientWidth) / (RADIUS * zoom);
    moveTo([d.center[0] - dx * degrees, d.center[1] + dy * degrees]);
  }

  function onClick(e: React.MouseEvent) {
    const moved = drag.current?.moved;
    drag.current = null;
    const id = (e.target as Element).closest('[data-country]')?.getAttribute('data-country');
    if (!moved && id && tracked.has(id)) onSelect(id);
  }

  // El protagonista va primero para que su nombre tenga prioridad.
  const markers = [selected.id, ...[...roles.keys()].filter((id) => id !== selected.id)].flatMap((id) => {
    const point = points.get(id);
    const xy = point && isVisible(point) ? projection(point) : null;
    const inside = xy && xy.every((v) => v > 0 && v < SIZE);
    return inside ? [{ id, x: xy[0], y: xy[1], text: data.names[id] }] : [];
  });
  const origin = points.get(selected.id);
  const arcs = [
    ...selected.beneficiaries.map((b) => ({ id: b.country, color: 'var(--beneficiary)', dash: '3 6' })),
    ...selected.affected.map((a) => ({ id: a.country, color: 'var(--affected)', dash: undefined })),
  ].filter((a) => a.id !== selected.id);
  const hoveredPoint = hovered && !roles.has(hovered) ? points.get(hovered) : undefined;
  const hoveredXy = hoveredPoint && isVisible(hoveredPoint) ? projection(hoveredPoint) : null;

  return (
    <div className="mx-auto w-full max-w-xl min-w-0">
      <div className="relative">
        <svg
          ref={svg}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Globo terráqueo centrado en ${data.names[selected.id]}. Los mismos datos están en el texto contiguo.`}
          className="block aspect-square w-full cursor-grab touch-pan-y overflow-hidden rounded-lg select-none active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => { if (drag.current && !drag.current.moved) drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
          onPointerLeave={() => { setHovered(null); if (!drag.current?.moved) drag.current = null; }}
          onClick={onClick}
        >
          <path d={path({ type: 'Sphere' }) ?? undefined} fill="var(--ocean)" stroke="var(--line)" />
          {features.map((f, i) => {
            const id = String(f.id);
            return (
              <path
                key={i}
                d={path(f) ?? undefined}
                data-country={id}
                fill={roles.get(id) ?? (tracked.has(id) ? 'var(--land-tracked)' : 'var(--land)')}
                stroke="var(--surface)"
                strokeWidth={0.6}
                className={tracked.has(id) ? 'cursor-pointer' : undefined}
                onPointerEnter={() => setHovered(tracked.has(id) ? id : null)}
              />
            );
          })}
          <g pointerEvents="none">
            {origin && arcs.map((a) => {
              const end = points.get(a.id);
              return end && (
                <path
                  key={a.id}
                  d={path({ type: 'LineString', coordinates: [origin, end] }) ?? undefined}
                  fill="none"
                  stroke={a.color}
                  strokeWidth={2.5}
                  strokeDasharray={a.dash}
                  strokeLinecap="round"
                />
              );
            })}
            {markers.map((l) => (
              <circle key={l.id} cx={l.x} cy={l.y} r={6} fill={roles.get(l.id)} stroke="var(--surface)" strokeWidth={2} />
            ))}
            {placeLabels(markers).map((l) => <Label key={l.id} {...l} />)}
            {hovered && hoveredXy && <Label x={hoveredXy[0]} y={hoveredXy[1] - 12} text={data.names[hovered]} />}
          </g>
        </svg>
        {features.length === 0 && (
          <p role="status" className="absolute inset-0 flex items-center justify-center text-sm text-muted">
            {failed ? 'No se pudo cargar el mapa. Recarga la página para reintentarlo.' : 'Cargando mapa…'}
          </p>
        )}
        <div className="absolute right-2 bottom-2 flex flex-col gap-1.5">
          <ZoomButton label="Acercar" symbol="+" disabled={zoom >= MAX_ZOOM} onClick={() => zoomTo(zoom * 1.5)} />
          <ZoomButton label="Alejar" symbol="−" disabled={zoom <= MIN_ZOOM} onClick={() => zoomTo(zoom / 1.5)} />
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <Key color="var(--actor)" text="Actúa" />
        <Key color="var(--affected)" text="Afectado" />
        <Key color="var(--beneficiary)" text="Beneficiado" />
        <Key color="var(--land-tracked)" text="Con datos" />
      </ul>
      <p className="mt-1.5 text-sm text-muted">Arrastra para girar el globo y toca un país con datos para elegirlo.</p>
    </div>
  );
}

function Label({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill="var(--ink)"
      stroke="var(--surface)"
      strokeWidth={5}
      strokeLinejoin="round"
      paintOrder="stroke"
      className="text-[22px] font-semibold sm:text-[18px]"
    >
      {text}
    </text>
  );
}

function Key({ color, text }: { color: string; text: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span aria-hidden="true" className="size-3 rounded-full" style={{ background: color }} />
      {text}
    </li>
  );
}

function ZoomButton({ label, symbol, disabled, onClick }: { label: string; symbol: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="size-10 rounded-md border border-line bg-surface text-lg leading-none disabled:opacity-40"
    >
      {symbol}
    </button>
  );
}
