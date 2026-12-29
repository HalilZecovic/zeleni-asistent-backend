import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterPlants, lightLabel, normalizeSearch, speciesName } from '../src/utils/plants.js';

const plants = [
  {
    id: 'one',
    nickname: 'Mila',
    location: 'Dnevna soba',
    light_level: 'bright_indirect',
    plant_species: { common_name: 'Monstera' }
  },
  {
    id: 'two',
    nickname: 'Kaktus',
    location: 'Balkon',
    light_level: 'direct',
    plant_species: { common_name: 'Svekrvin jezik' }
  }
];

test('plant search ignores letter accents and matches species or location', () => {
  assert.deepEqual(filterPlants(plants, 'dnevna soba').map((plant) => plant.id), ['one']);
  assert.deepEqual(filterPlants(plants, 'svekrvin jezik').map((plant) => plant.id), ['two']);
  assert.equal(normalizeSearch('Živá biljka'), 'ziva biljka');
});

test('empty plant search returns all plants', () => {
  assert.equal(filterPlants(plants, '  '), plants);
});

test('plant labels have safe fallbacks', () => {
  assert.equal(speciesName(plants[0]), 'Monstera');
  assert.equal(speciesName({}), 'Sobna biljka');
  assert.equal(lightLabel('direct'), 'Direktno svjetlo');
  assert.equal(lightLabel(null), 'Svjetlo nije navedeno');
});
