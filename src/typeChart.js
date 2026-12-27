export const ALL_18_TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison", "ground", "flying",
  "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy",
];

const ATTACK_CHART = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

const STAT_KEYS = [
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
];

function getMemberTypes(pokemon) {
  if (Array.isArray(pokemon?.types) && pokemon.types.length > 0) {
    return pokemon.types.map((t) => String(t).toLowerCase());
  }
  const fallback = pokemon?.primaryType || pokemon?.type;
  return fallback ? [String(fallback).toLowerCase()] : [];
}

export function analyzeTeam(members = []) {
  const teamTypes = new Set();
  for (const member of members) {
    for (const t of getMemberTypes(member)) {
      teamTypes.add(t);
    }
  }

  const covered = [];
  const uncovered = [];
  for (const defender of ALL_18_TYPES) {
    let hitsSuperEffective = false;
    for (const attacker of teamTypes) {
      const mult = ATTACK_CHART[attacker]?.[defender] ?? 1;
      if (mult > 1) {
        hitsSuperEffective = true;
        break;
      }
    }
    if (hitsSuperEffective) covered.push(defender);
    else uncovered.push(defender);
  }

  const sharedWeaknesses = [];
  for (const attacker of ALL_18_TYPES) {
    let weakCount = 0;
    for (const member of members) {
      const defTypes = getMemberTypes(member);
      if (defTypes.length === 0) continue;
      let mult = 1;
      for (const def of defTypes) {
        mult *= ATTACK_CHART[attacker]?.[def] ?? 1;
      }
      if (mult > 1) weakCount += 1;
    }
    if (weakCount >= 2) {
      sharedWeaknesses.push({ type: attacker, count: weakCount });
    }
  }

  const statTotals = [];
  const statSums = {
    hp: 0,
    attack: 0,
    defense: 0,
    "special-attack": 0,
    "special-defense": 0,
    speed: 0,
  };
  let statMemberCount = 0;

  for (const member of members) {
    const stats = member?.stats;
    if (!stats) continue;

    statMemberCount += 1;

    if (Array.isArray(stats)) {
      if (stats.length === 0) {
        statMemberCount -= 1;
        continue;
      }
      let total = 0;
      for (const s of stats) {
        const name = s.stat?.name ?? s.name;
        const val = Number(s.base_stat ?? s.value ?? 0);
        total += val;
        if (name in statSums) statSums[name] += val;
      }
      statTotals.push(total);
    } else if (typeof stats === "object") {
      let total = 0;
      for (const key of STAT_KEYS) {
        const val = Number(stats[key] ?? 0);
        statSums[key] += val;
        total += val;
      }
      statTotals.push(typeof stats.total === "number" ? stats.total : total);
    }
  }

  const avgBst =
    statTotals.length > 0
      ? Math.round(statTotals.reduce((a, b) => a + b, 0) / statTotals.length)
      : null;

  const avgStats =
    statMemberCount > 0
      ? Object.fromEntries(
          Object.entries(statSums).map(([k, sum]) => [
            k,
            Math.round(sum / statMemberCount),
          ])
        )
      : null;

  return {
    covered,
    uncovered,
    sharedWeaknesses,
    avgBst,
    avgStats,
    statMemberCount,
  };
}