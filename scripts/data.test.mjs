import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (name) => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));
const files = ['politics', 'debt', 'us-relations', 'world'];
const SOURCE_TYPES = ['oficial', 'prensa', 'análisis', 'mercado', 'parte interesada'];
const ACTION_TYPES = ['Uso de la fuerza', 'Presión militar', 'Presión económica', 'Presión diplomática', 'Represión interna'];
const REGIONS = ['Américas', 'Europa y Rusia', 'Asia y Medio Oriente'];

/** Recorre todos los objetos de un JSON. */
function* objects(value, path) {
  if (value === null || typeof value !== 'object') return;
  if (!Array.isArray(value)) yield [value, path];
  for (const [key, child] of Object.entries(value)) yield* objects(child, `${path}.${key}`);
}

function assertDate(value, where) {
  assert.match(value, /^\d{4}-\d{2}(-\d{2})?$/, where);
  const time = Date.parse(value);
  assert.ok(!Number.isNaN(time) && new Date(time).toISOString().startsWith(value), `${where}: fecha inexistente`);
  assert.ok(time <= Date.now() + 86_400_000, `${where}: fecha futura`);
}

for (const file of files) {
  test(`${file}.json: fuentes, fechas e identificadores válidos`, () => {
    for (const [item, where] of objects(read(file), file)) {
      if (item.updatedAt !== undefined) assertDate(item.updatedAt, `${where}.updatedAt`);
      if (item.date !== undefined) assertDate(item.date, `${where}.date`);
      if (item.sources !== undefined) {
        assert.ok(item.sources.length > 0, `${where}: sin fuentes`);
        assert.equal(new Set(item.sources.map((s) => s.url)).size, item.sources.length, `${where}: fuente repetida`);
        for (const s of item.sources) {
          assert.equal(new URL(s.url).protocol, 'https:', `${where}: ${s.url}`);
          assert.ok(s.name.trim(), `${where}: fuente sin nombre`);
          assert.ok(SOURCE_TYPES.includes(s.type), `${where}: tipo de fuente «${s.type}»`);
        }
      }
      if (item.image) assert.ok(existsSync(new URL(`../public/fotos/${item.image.file}`, import.meta.url)), `${where}: falta la foto`);
      for (const [key, list] of Object.entries(item)) {
        if (!Array.isArray(list)) continue;
        const ids = list.map((x) => x?.id).filter((id) => id !== undefined);
        assert.equal(new Set(ids).size, ids.length, `${where}.${key}: id repetido`);
      }
    }
  });
}

test('world.json: países, regiones y categorías conocidos', () => {
  const { names, countries } = read('world');
  const topology = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-110m.json', import.meta.url), 'utf8'));
  const onMap = new Set(topology.objects.countries.geometries.map((g) => g.id));
  for (const c of countries) {
    assert.ok(REGIONS.includes(c.region), `${c.id}: región «${c.region}»`);
    assert.ok(ACTION_TYPES.includes(c.type), `${c.id}: tipo «${c.type}»`);
    assert.equal(typeof c.attributed, 'boolean', `${c.id}: falta attributed`);
    assert.ok(c.affected.length > 0, `${c.id}: sin afectados`);
    for (const id of [c.id, ...c.affected.map((a) => a.country), ...c.beneficiaries.map((b) => b.country)]) {
      assert.ok(names[id], `${c.id}: falta el nombre de ${id}`);
      assert.ok(onMap.has(id), `${c.id}: ${id} no está en el mapa`);
    }
  }
});
