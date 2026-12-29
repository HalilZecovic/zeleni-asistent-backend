export function normalizeSearch(value = '') {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();
}

export function filterPlants(plants, query) {
  const search = normalizeSearch(query.trim());
  if (!search) return plants;
  return plants.filter((plant) => {
    const species = plant.plant_species?.common_name || '';
    return normalizeSearch(`${plant.nickname} ${species} ${plant.location || ''}`).includes(search);
  });
}

export function speciesName(plant) {
  return plant?.plant_species?.common_name || 'Sobna biljka';
}

export function lightLabel(value) {
  return {
    low: 'Slabo svjetlo',
    medium: 'Srednje svjetlo',
    bright_indirect: 'Indirektno svjetlo',
    direct: 'Direktno svjetlo'
  }[value] || 'Svjetlo nije navedeno';
}
