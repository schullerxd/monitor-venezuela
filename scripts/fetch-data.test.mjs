import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { selectMarkets } from './fetch-data.mjs';

const run = promisify(execFile);
const SCRIPT = fileURLToPath(new URL('./fetch-data.mjs', import.meta.url));
const market = (over = {}) => ({
  id: '1', question: 'Will X happen in Venezuela?', active: true, closed: false,
  outcomes: '["Yes", "No"]', outcomePrices: '["0.625", "0.375"]', volume: '1234.6',
  endDate: '2999-01-01T00:00:00Z', ...over,
});
const event = (markets, over = {}) => ({ title: 'Venezuela event', slug: 'venezuela-event', closed: false, markets, ...over });

async function runAgainst(handler) {
  const server = createServer(handler).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const output = join(await mkdtemp(join(tmpdir(), 'poly-')), 'polymarket.json');
  await writeFile(output, '{"updatedAt":"previo","markets":[]}');
  try {
    const { stdout } = await run(process.execPath, [SCRIPT], {
      env: { ...process.env, NODE_USE_ENV_PROXY: '0', POLYMARKET_API: `http://127.0.0.1:${server.address().port}`, POLYMARKET_OUTPUT: output },
    });
    return { stdout, data: JSON.parse(await readFile(output, 'utf8')) };
  } finally {
    server.close();
  }
}

test('convierte precios y volumen', () => {
  const [m] = selectMarkets([event([market()])]);
  assert.deepEqual([m.yes, m.no, m.volumeUsd], [62.5, 37.5, 1235]);
  assert.equal(m.url, 'https://polymarket.com/event/venezuela-event');
});

test('descarta cerrados, vencidos, no binarios y ajenos', () => {
  assert.equal(selectMarkets([
    event([
      market({ id: 'a', closed: true }),
      market({ id: 'b', endDate: '2020-01-01T00:00:00Z' }),
      market({ id: 'c', outcomes: '["A","B"]' }),
      market({ id: 'd', outcomePrices: undefined }),
    ]),
    event([market({ id: 'e', question: 'Next leader out?' })], { title: 'World leaders' }),
  ]).length, 0);
});

test('en un evento con varias opciones oculta las residuales', () => {
  const option = (id, yes) => market({ id, outcomePrices: JSON.stringify([String(yes), String(1 - yes)]) });
  const result = selectMarkets([event([option('a', 0.6), option('b', 0.0005), option('c', 0.2)])]);
  assert.deepEqual(result.map((m) => m.id).sort(), ['a', 'c']);
  // Si todas son residuales se conserva la principal.
  assert.equal(selectMarkets([event([option('a', 0.004), option('b', 0.0005)])]).length, 1);
});

test('guarda los datos y recorre las páginas', async () => {
  const { data } = await runAgainst((req, res) => {
    const page = new URL(req.url, 'http://x').searchParams.get('page');
    res.end(JSON.stringify({ events: [event([market({ id: page })])], pagination: { hasMore: page === '1' } }));
  });
  assert.equal(data.markets.length, 2);
});

test('si la API falla, conserva el JSON y termina bien', async () => {
  const cases = [
    (_, res) => { res.statusCode = 503; res.end(); },
    (_, res) => res.end('<html>'),
    (_, res) => res.end('{"events":[]}'),
  ];
  await Promise.all(cases.map(async (handler) => {
    const { stdout, data } = await runAgainst(handler);
    assert.equal(data.updatedAt, 'previo');
    assert.match(stdout, /::warning::/);
  }));
});
