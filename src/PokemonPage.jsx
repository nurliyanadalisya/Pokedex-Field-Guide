import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import PokemonDetails from "./PokemonDetails.jsx";

const API = "https://pokeapi.co/api/v2";

const STAT_LABELS = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

function formatName(text = "") {
  return text.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function getIdFromUrl(url = "") {
  const parts = url.split("/").filter(Boolean);
  return Number(parts[parts.length - 1]);
}

function flattenEvolution(node, list = [], triggerLevel = null) {
  if (!node) return list;
  const id = getIdFromUrl(node.species.url);
  list.push({
    id,
    name: node.species.name,
    level: triggerLevel,
  });

  if (node.evolves_to?.length > 0) {
    const next = node.evolves_to[0];
    const minLevel = next.evolution_details?.[0]?.min_level ?? null;
    flattenEvolution(next, list, minLevel);
  }
  return list;
}

function formatMult(mult) {
  if (mult === 0.25) return "×¼";
  if (mult === 0.5) return "×½";
  return `×${mult}`;
}

export default function PokemonPage({
  roster = [],
  teamIds = [],
  captainId = null,
  onToggle,
  onSetCaptain,
}) {
  const { id } = useParams();
  const numericId = Number(id);
  const currentIndex = roster.findIndex((p) => p.id === numericId);
  const pokemon = currentIndex >= 0 ? roster[currentIndex] : null;

  const prevPokemon = currentIndex > 0 ? roster[currentIndex - 1] : null;
  const nextPokemon =
    currentIndex >= 0 && currentIndex < roster.length - 1
      ? roster[currentIndex + 1]
      : null;

  const [pokeApiData, setPokeApiData] = useState(null);
  const [species, setSpecies] = useState(null);
  const [evolution, setEvolution] = useState([]);
  const [matchups, setMatchups] = useState({
    weak: [],
    resist: [],
    immune: [],
  });

  useEffect(() => {
    if (!numericId) return;

    const controller = new AbortController();
    let ignore = false;

    async function loadExtraDetails() {
      try {
        const pokeRes = await fetch(`${API}/pokemon/${numericId}`, {
          signal: controller.signal,
        });
        if (!pokeRes.ok) return;
        const pokeData = await pokeRes.json();

        const speciesRes = await fetch(`${API}/pokemon-species/${numericId}`, {
          signal: controller.signal,
        });
        const speciesData = speciesRes.ok ? await speciesRes.json() : null;

        let evoChain = [];
        if (speciesData?.evolution_chain?.url) {
          const evoRes = await fetch(speciesData.evolution_chain.url, {
            signal: controller.signal,
          });
          if (evoRes.ok) {
            const evoData = await evoRes.json();
            evoChain = flattenEvolution(evoData.chain);
          }
        }

        const typeUrls = pokeData.types.map((t) => t.type.url);
        const typeResponses = await Promise.all(
          typeUrls.map((url) =>
            fetch(url, { signal: controller.signal }).then((r) => r.json())
          )
        );

        const multipliers = {};
        for (const t of typeResponses) {
          const rel = t.damage_relations;
          for (const d of rel.double_damage_from) {
            multipliers[d.name] = (multipliers[d.name] ?? 1) * 2;
          }
          for (const h of rel.half_damage_from) {
            multipliers[h.name] = (multipliers[h.name] ?? 1) * 0.5;
          }
          for (const z of rel.no_damage_from) {
            multipliers[z.name] = 0;
          }
        }

        const weak = [];
        const resist = [];
        const immune = [];

        Object.entries(multipliers).forEach(([typeName, mult]) => {
          if (mult === 0) immune.push({ type: typeName, mult });
          else if (mult > 1) weak.push({ type: typeName, mult });
          else if (mult < 1) resist.push({ type: typeName, mult });
        });

        if (ignore) return;
        setPokeApiData(pokeData);
        setSpecies(speciesData);
        setEvolution(evoChain);
        setMatchups({ weak, resist, immune });
      } catch (err) {
        if (err?.name !== "AbortError" && !ignore) {
        }
      }
    }

    loadExtraDetails();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [numericId]);

  if (!pokemon) {
    return (
      <main className="w-full max-w-none flex-1 px-4 py-12 text-left sm:px-6 lg:px-10">
        <div className="rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 shadow-xs">
          <h1 className="text-2xl font-bold text-[#1E293B]">
            Pokémon not found
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            We couldn’t find a Pokémon with ID #{id} in the current roster.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1 rounded-full bg-[#3B82F6] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
          >
            ← Back to roster
          </Link>
        </div>
      </main>
    );
  }

  const isSelected = teamIds.includes(pokemon.id);
  const isCaptain = captainId === pokemon.id;
  const types =
    Array.isArray(pokemon.types) && pokemon.types.length > 0
      ? pokemon.types
      : [pokemon.primaryType || pokemon.type || "normal"];

  const stats = pokeApiData?.stats ?? [];
  const statTotal = stats.reduce((sum, s) => sum + s.base_stat, 0);
  const typesLabel = types.map((t) => formatName(String(t))).join(" / ");

  return (
    <main className="w-full max-w-none flex-1 space-y-5 px-4 py-8 text-left sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] transition hover:text-[#1E293B]"
        >
          ← Back to roster
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {isSelected && !isCaptain && onSetCaptain && (
            <button
              type="button"
              onClick={() => onSetCaptain(pokemon.id)}
              className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#1E293B] transition hover:bg-[#F4F6F8]"
            >
              Make captain
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggle?.(pokemon.id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              isSelected
                ? "bg-[#1E293B] text-white hover:bg-[#EF5350]"
                : "bg-[#3B82F6] text-white hover:opacity-95"
            }`}
          >
            {isSelected ? "Remove from team" : "Add to team"}
          </button>
        </div>
      </div>

      <section className="rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <div className="flex h-72 items-center justify-center rounded-2xl bg-[#F4F6F8] p-6 sm:h-80">
            {pokemon.picture ? (
              <img
                src={pokemon.picture}
                alt={pokemon.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-sm text-[#64748B]">No artwork</span>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#F4F6F8] px-3 py-1 text-xs font-semibold text-[#64748B]">
                #{String(pokemon.id).padStart(3, "0")}
              </span>

              {types.map((t) => {
                const primaryType = String(t).toLowerCase();
                let badgeColor = "bg-gray-200 text-gray-800";

                if (primaryType === "grass") {
                  badgeColor = "bg-green-100 text-green-800";
                } else if (primaryType === "poison") {
                  badgeColor = "bg-purple-100 text-purple-800";
                } else if (primaryType === "fire") {
                  badgeColor = "bg-red-100 text-red-800";
                } else if (primaryType === "water") {
                  badgeColor = "bg-blue-100 text-blue-800";
                } else if (primaryType === "electric") {
                  badgeColor = "bg-amber-100 text-amber-800";
                } else if (
                  primaryType === "rock" ||
                  primaryType === "ground"
                ) {
                  badgeColor = "bg-stone-200 text-stone-800";
                }

                return (
                  <span
                    key={t}
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeColor}`}
                  >
                    {t}
                  </span>
                );
              })}

              {isCaptain && (
                <span className="rounded-full bg-[#EF5350]/12 px-3 py-1 text-xs font-semibold text-[#EF5350]">
                  Captain
                </span>
              )}
            </div>

            <h1 className="text-4xl font-black tracking-tight capitalize text-[#1E293B] sm:text-5xl">
              {pokemon.name}
            </h1>

            {pokemon.description && (
              <p className="max-w-2xl text-sm leading-relaxed text-[#64748B] sm:text-base">
                {pokemon.description}
              </p>
            )}

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8] p-5">
              <PokemonDetails id={pokemon.id} key={pokemon.id} />
            </div>
          </div>
        </div>
      </section>

      {stats.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-2xl font-bold text-[#1E293B]">Base stats</h2>
            <span className="text-xs text-[#64748B]">Bars are capped at 180</span>
          </div>

          <div className="space-y-3 rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs">
            {stats.map((s) => {
              const widthPct = Math.min(100, (s.base_stat / 180) * 100);
              return (
                <div
                  key={s.stat.name}
                  className="grid grid-cols-12 items-center gap-3 text-sm"
                >
                  <span className="col-span-3 text-[#64748B]">
                    {STAT_LABELS[s.stat.name] ?? formatName(s.stat.name)}
                  </span>
                  <div className="col-span-7 h-2 overflow-hidden rounded-full bg-[#F4F6F8]">
                    <div
                      className="h-full rounded-full bg-[#3B82F6]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right font-semibold tabular-nums text-[#1E293B]">
                    {s.base_stat}
                  </span>
                </div>
              );
            })}

            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3 text-sm">
              <span className="text-[#64748B]">Base stat total</span>
              <span className="text-lg font-bold tabular-nums text-[#1E293B]">
                {statTotal}
              </span>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-2xl font-bold text-[#1E293B]">Type matchups</h2>
          <span className="text-xs text-[#64748B]">
            Damage taken as {typesLabel}
          </span>
        </div>

        <div className="space-y-4 rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 text-sm shadow-xs">
          <div>
            <p className="mb-2 text-xs text-[#64748B]">Weak to</p>
            <div className="flex flex-wrap gap-2">
              {matchups.weak.length === 0 ? (
                <span className="text-[#64748B]">None</span>
              ) : (
                matchups.weak.map((item) => (
                  <span
                    key={item.type}
                    className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold capitalize text-red-700"
                  >
                    {item.type} {formatMult(item.mult)}
                  </span>
                ))
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-[#64748B]">Resistant to</p>
            <div className="flex flex-wrap gap-2">
              {matchups.resist.length === 0 ? (
                <span className="text-[#64748B]">None</span>
              ) : (
                matchups.resist.map((item) => (
                  <span
                    key={item.type}
                    className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700"
                  >
                    {item.type} {formatMult(item.mult)}
                  </span>
                ))
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-[#64748B]">Immune to</p>
            <div className="flex flex-wrap gap-2">
              {matchups.immune.length === 0 ? (
                <span className="text-[#64748B]">None</span>
              ) : (
                matchups.immune.map((item) => (
                  <span
                    key={item.type}
                    className="rounded-full bg-[#F4F6F8] px-3 py-1 text-xs font-semibold capitalize text-[#1E293B]"
                  >
                    {item.type} ×0
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[#1E293B]">Evolution</h2>
          <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs">
            {evolution.length === 0 ? (
              <span className="text-sm text-[#64748B]">Loading…</span>
            ) : (
              evolution.map((stage, index) => {
                const isCurrent = stage.id === pokemon.id;
                return (
                  <div key={stage.id} className="flex items-center gap-2">
                    {index > 0 && (
                      <div className="flex flex-col items-center text-[11px] text-[#64748B]">
                        {stage.level ? <span>Level {stage.level}</span> : null}
                        <span aria-hidden="true">→</span>
                      </div>
                    )}
                    <Link
                      to={`/pokemon/${stage.id}`}
                      className={
                        isCurrent
                          ? "rounded-xl border border-[#3B82F6] bg-[#3B82F6]/10 px-3 py-2 text-sm text-[#3B82F6]"
                          : "rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1E293B] hover:bg-[#F4F6F8]"
                      }
                    >
                      <p className="text-[11px] text-[#64748B]">
                        #{String(stage.id).padStart(3, "0")}
                      </p>
                      <p className="font-semibold capitalize">{stage.name}</p>
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-2xl font-bold text-[#1E293B]">Training</h2>
          <div className="grid grid-cols-2 gap-4 rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 text-sm shadow-xs">
            <div>
              <p className="text-xs text-[#64748B]">Habitat</p>
              <p className="mt-0.5 font-semibold text-[#1E293B]">
                {species?.habitat ? formatName(species.habitat.name) : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Egg groups</p>
              <p className="mt-0.5 font-semibold text-[#1E293B]">
                {species?.egg_groups?.length
                  ? species.egg_groups.map((g) => formatName(g.name)).join(", ")
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Growth rate</p>
              <p className="mt-0.5 font-semibold text-[#1E293B]">
                {species?.growth_rate
                  ? formatName(species.growth_rate.name)
                  : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Capture rate</p>
              <p className="mt-0.5 font-semibold text-[#1E293B]">
                {species?.capture_rate ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Base happiness</p>
              <p className="mt-0.5 font-semibold text-[#1E293B]">
                {species?.base_happiness ?? "—"}
              </p>
            </div>
          </div>
        </section>
      </div>

      <nav
        aria-label="Adjacent Pokémon"
        className="flex flex-wrap items-center justify-between gap-4 pt-1 text-sm font-medium text-[#64748B]"
      >
        {prevPokemon ? (
          <Link
            to={`/pokemon/${prevPokemon.id}`}
            className="transition hover:text-[#1E293B]"
          >
            ← Previous Pokémon:{" "}
            <span className="capitalize text-[#1E293B]">
              {prevPokemon.name}
            </span>
          </Link>
        ) : (
          <span />
        )}

        {nextPokemon ? (
          <Link
            to={`/pokemon/${nextPokemon.id}`}
            className="transition hover:text-[#1E293B]"
          >
            Next Pokémon:{" "}
            <span className="capitalize text-[#1E293B]">
              {nextPokemon.name}
            </span>{" "}
            →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}