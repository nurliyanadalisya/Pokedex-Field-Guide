const POKEAPI_BASE = "https://pokeapi.co/api/v2";
const STARTER_IDS = new Set([1, 4, 7]);
const pokemonCache = new Map();

// Seed list kept as a tiny starting point for IDs/fallback names
export const roster = [
  { id: 1, name: "Bulbasaur" },
  { id: 4, name: "Charmander" },
  { id: 7, name: "Squirtle" },
];

function normalizePokemon(data, species = null) {
  const statsMap = Object.fromEntries(
    data.stats.map((item) => [item.stat.name, item.base_stat])
  );
  const types = data.types.map((item) => item.type.name);
  const flavorEntry = species?.flavor_text_entries?.find(
    (entry) => entry.language.name === "en"
  );

  return {
    id: data.id,
    name: data.name,
    picture:
      data.sprites.other?.["official-artwork"]?.front_default ||
      data.sprites.front_default ||
      "",
    types,
    primaryType: types[0] ?? "normal",
    group: STARTER_IDS.has(data.id) ? "Kanto Starters" : "Other Kanto Pokémon",
    heightM: data.height / 10,
    weightKg: data.weight / 10,
    stats: {
      hp: statsMap.hp ?? 0,
      attack: statsMap.attack ?? 0,
      defense: statsMap.defense ?? 0,
      "special-attack": statsMap["special-attack"] ?? 0,
      "special-defense": statsMap["special-defense"] ?? 0,
      speed: statsMap.speed ?? 0,
      total: data.stats.reduce((sum, item) => sum + item.base_stat, 0),
    },
    abilities: data.abilities.map((item) => item.ability.name),
    eggGroups: species?.egg_groups?.map((group) => group.name) ?? [],
    generation: species?.generation?.name ?? "unknown",
    description: flavorEntry
      ? flavorEntry.flavor_text.replace(/[\f\n\r]+/g, " ")
      : "No description available.",
  };
}

export async function fetchPokemonFull(idOrName, { includeSpecies = true } = {}) {
  const cacheKey = `${String(idOrName).toLowerCase()}:${includeSpecies ? "full" : "base"}`;
  if (pokemonCache.has(cacheKey)) {
    return pokemonCache.get(cacheKey);
  }

  const res = await fetch(`${POKEAPI_BASE}/pokemon/${idOrName}/`);
  if (!res.ok) throw new Error(`Failed to fetch Pokémon ${idOrName}`);
  const data = await res.json();

  let species = null;
  if (includeSpecies && data.species?.url) {
    const speciesRes = await fetch(data.species.url);
    if (speciesRes.ok) {
      species = await speciesRes.json();
    }
  }

  const normalized = normalizePokemon(data, species);
  pokemonCache.set(cacheKey, normalized);
  return normalized;
}

export async function fetchRosterFromApi(seedList = roster) {
  return Promise.all(
    seedList.map((entry) => fetchPokemonFull(entry.id, { includeSpecies: false }))
  );
}

export async function fetchPokemonCatalog({ limit = 24, offset = 0 } = {}) {
  const listRes = await fetch(
    `${POKEAPI_BASE}/pokemon?limit=${limit}&offset=${offset}`
  );
  if (!listRes.ok) throw new Error("Failed to fetch Pokémon catalog");
  const listData = await listRes.json();

  return Promise.all(
    listData.results.map(async (entry) => {
      const res = await fetch(entry.url);
      if (!res.ok) throw new Error(`Failed to fetch ${entry.name}`);
      const data = await res.json();
      const normalized = normalizePokemon(data, null);
      pokemonCache.set(`${normalized.id}:base`, normalized);
      return normalized;
    })
  );
}