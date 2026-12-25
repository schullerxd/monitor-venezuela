#!/usr/bin/env node
/**
 * Actualiza src/data/polymarket.json con los mercados activos sobre Venezuela.
 *
 * Fuente: Gamma API de Polymarket (pública, sin clave).
 * Regla principal: ante cualquier fallo (red, HTTP, formato, cero resultados)
 * se conserva el JSON anterior y el proceso termina con código 0, para que el
 * despliegue continúe. La web avisa si los datos quedan antiguos.
 */
import { readFile, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const API = process.env.POLYMARKET_API ?? 'https://gamma-api.polymarket.com';
const OUTPUT =
  process.env.POLYMARKET_OUTPUT ??
  fileURLToPath(new URL('../src/data/polymarket.json', import.meta.url));

const KEYWORD = 'Venezuela';
// La búsqueda es difusa y devuelve también otros países: se exige que el evento
// o la pregunta nombren a Venezuela o a sus protagonistas.
const RELEVANT = /venezuela|maduro|machado|delcy|cilia flores/i;
const MAX_PAGES = 5;
const MAX_PER_EVENT = 4; // evita que un evento con 20 candidatos llene el panel
const MIN_OPTION_YES = 1; // % mínimo para mostrar una opción secundaria de un evento
const MAX_MARKETS = 30;
const ATTEMPTS = 3;
const TIMEOUT_MS = 15_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url) {
  let lastError;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      lastError = error;
      if (attempt < ATTEMPTS) await sleep(1000 * 2 ** (attempt - 1));
    }
  }
  throw lastError;
}

/** Gamma devuelve `outcomes` y `outcomePrices` como texto JSON. */
function parseList(value) {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function normalizeMarket(market, event, now = Date.now()) {
  if (market.closed || market.archived || market.active === false) return null;
  if (market.endDate && Date.parse(market.endDate) < now) return null;

  const outcomes = parseList(market.outcomes).map((o) => String(o).toLowerCase());
  const prices = parseList(market.outcomePrices).map(Number);
  const yes = prices[outcomes.indexOf('yes')];
  const no = prices[outcomes.indexOf('no')];
  if (![yes, no].every((p) => Number.isFinite(p) && p >= 0 && p <= 1)) return null;
  if (!market.question || !event.slug) return null;

  const yesPercent = Math.round(yes * 1000) / 10;
  return {
    id: String(market.id),
    question: market.question,
    event: event.title,
    yes: yesPercent,
    no: Math.round((100 - yesPercent) * 10) / 10, // siempre suman 100
    volumeUsd: Math.round(Number(market.volumeNum ?? market.volume) || 0),
    endDate: market.endDate ?? null,
    url: `https://polymarket.com/event/${encodeURIComponent(event.slug)}`,
  };
}

export function selectMarkets(events, now = Date.now()) {
  const seen = new Set();
  const selected = [];

  for (const event of events) {
    if (event.closed) continue;
    const eventMatches = RELEVANT.test(event.title ?? '');
    const markets = (event.markets ?? [])
      .filter((m) => eventMatches || RELEVANT.test(m.question ?? ''))
      .map((m) => normalizeMarket(m, event, now))
      .filter((m) => m && !seen.has(m.id))
      .sort((a, b) => b.yes - a.yes || b.volumeUsd - a.volumeUsd)
      .filter((m, i) => i === 0 || m.yes >= MIN_OPTION_YES)
      .slice(0, MAX_PER_EVENT);
    for (const market of markets) {
      seen.add(market.id);
      selected.push(market);
    }
  }
  return selected.sort((a, b) => b.volumeUsd - a.volumeUsd).slice(0, MAX_MARKETS);
}

async function searchEvents() {
  const events = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = new URL('/public-search', API);
    url.search = new URLSearchParams({
      q: KEYWORD,
      events_status: 'active',
      limit_per_type: '50',
      page: String(page),
    });
    const body = await getJson(url);
    if (body.events != null && !Array.isArray(body.events)) {
      throw new Error('Respuesta con formato inesperado');
    }
    events.push(...(body.events ?? []));
    if (!body.pagination?.hasMore) break;
  }
  return events;
}

async function main() {
  try {
    const markets = selectMarkets(await searchEvents());
    if (markets.length === 0) throw new Error('La API no devolvió mercados activos utilizables');

    const data = {
      updatedAt: new Date().toISOString(),
      source: { name: 'Polymarket (Gamma API)', url: 'https://polymarket.com/predictions/venezuela', type: 'mercado' },
      markets,
    };
    // Escritura atómica: nunca queda un JSON a medias.
    await writeFile(`${OUTPUT}.tmp`, `${JSON.stringify(data, null, 2)}\n`);
    await rename(`${OUTPUT}.tmp`, OUTPUT);
    console.log(`Polymarket: ${markets.length} mercados guardados.`);
  } catch (error) {
    const reason = error.cause?.message ?? error.message;
    const previous = await readFile(OUTPUT, 'utf8').then(JSON.parse).catch(() => null);
    // "::warning::" aparece como aviso en el resumen de GitHub Actions.
    console.log(`::warning::Polymarket no disponible (${reason}). Se conserva el JSON anterior (${previous?.updatedAt ?? 'sin datos'}).`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
