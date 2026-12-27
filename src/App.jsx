import "./App.css";
import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router";

import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import PokemonCard from "./PokemonCard.jsx";
import TrainerNote from "./TrainerNote.jsx";
import PokemonPage from "./PokemonPage.jsx";
import Team from "./Team.jsx";
import NotFound from "./NotFound.jsx";
import useTeam from "./useTeam.js";
import { fetchPokemonCatalog } from "./Pokemon.js";

const TYPES = [ "normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison",
  "ground", "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy",
];

const PAGE_SIZE = 12;
const MAX_TEAM = 6;
const TOTAL_KANTO = 151;

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500";

const teamActionButtonClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-40";

export default function App() {
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offset, setOffset] = useState(0);

  const [openId, setOpenId] = useState(null);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [sortBy, setSortBy] = useState("id");
  const [knownPokemon, setKnownPokemon] = useState({});

  useEffect(() => {
    let ignore = false;
    setLoading(true);

    fetchPokemonCatalog({ limit: TOTAL_KANTO, offset: 0 })
      .then((items) => {
        if (!ignore) {
          setRoster(items);
          setKnownPokemon((prev) => {
            const next = { ...prev };
            items.forEach((p) => {
              next[p.id] = p;
            });
            return next;
          });
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const {
    teamIds,
    captainId,
    pendingId,
    toggleMember,
    replaceMember,
    cancelReplacement,
    setCaptain,
    clearTeam,
  } = useTeam(roster);

  const teamMembers = teamIds
    .map((id) => knownPokemon[id] ?? roster.find((pokemon) => pokemon.id === id))
    .filter(Boolean);

  const pendingMember =
    pendingId === null
      ? null
      : roster.find((pokemon) => pokemon.id === pendingId) ?? null;

  const isReplacing = pendingMember !== null;

  const cleanQuery = query.trim().toLowerCase().replace(/^#/, "");

  const filteredRoster = roster.filter((pokemon) => {
    const matchesName = pokemon.name.toLowerCase().includes(cleanQuery);
    const matchesId =
      cleanQuery !== "" &&
      (String(pokemon.id).includes(cleanQuery) ||
        String(pokemon.id).padStart(3, "0").includes(cleanQuery));
    const matchesQuery = cleanQuery === "" || matchesName || matchesId;
    const matchesType =
      type === "All" || pokemon.types?.includes(type.toLowerCase());
    return matchesQuery && matchesType;
  });

  const sortedRoster = [...filteredRoster].sort((a, b) =>
    sortBy === "name" ? a.name.localeCompare(b.name) : a.id - b.id
  );

  const maxPages = Math.max(1, Math.ceil(sortedRoster.length / PAGE_SIZE));
  const safeOffset = Math.min(offset, (maxPages - 1) * PAGE_SIZE);
  const currentPage = Math.floor(safeOffset / PAGE_SIZE) + 1;
  const pages = Array.from({ length: maxPages }, (_, i) => i + 1);
  const paginatedRoster = sortedRoster.slice(
    safeOffset,
    safeOffset + PAGE_SIZE
  );

  function clearFilters() {
    setQuery("");
    setType("All");
    setSortBy("id");
    setOffset(0);
  }

  function handleClearTeamClick() {
    if (teamMembers.length === 0 || isReplacing) return;
    if (window.confirm("Remove every Pokémon from your team?")) {
      clearTeam();
    }
  }

  const rosterPage = (
    <main
      id="roster"
      className="w-full max-w-none flex-1 space-y-8 px-4 py-8 text-left sm:px-6 lg:px-10"
    >
      <section className="space-y-2">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
          Pokédex Field Guide
        </h1>
        <p className="max-w-2xl text-slate-600">
          Browse the roster, check live facts, compare Pokémon and build a team.
        </p>
      </section>

      <section className="space-y-5">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <label className="grid w-full gap-1.5 text-left text-xs font-semibold text-slate-900">
              Search Pokémon
              <input
                type="search"
                className={fieldClass}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOffset(0);
                }}
                placeholder="Try Pikachu or 25"
              />
            </label>

            <label className="grid w-full gap-1.5 text-left text-xs font-semibold text-slate-900">
              Type
              <select
                className={fieldClass}
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setOffset(0);
                }}
              >
                <option value="All">All types</option>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid w-full gap-1.5 text-left text-xs font-semibold text-slate-900">
              Sort by
              <select
                className={fieldClass}
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setOffset(0);
                }}
              >
                <option value="id">Pokédex number</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>

            <button
              type="button"
              onClick={clearFilters}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
            >
              Clear filters
            </button>
          </div>
        </div>

        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Your team
              </h2>
              <p role="status" className="text-sm text-slate-600">
                Team count:{" "}
                <strong className="font-semibold text-slate-900">
                  {teamMembers.length} / {MAX_TEAM}
                </strong>
              </p>
            </div>

            <Link
              to="/team"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Open full team builder →
            </Link>
          </div>

          {teamMembers.length > 0 && (
            <ul className="space-y-3">
              {teamMembers.map((pokemon) => {
                const isCaptain = pokemon.id === captainId;

                return (
                  <li
                    key={pokemon.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg font-bold capitalize text-slate-900">
                        {pokemon.name}
                      </span>
                      {isCaptain && (
                        <span className="rounded-full bg-red-500 px-2.5 py-0.5 text-xs font-semibold text-white">
                          Captain
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/pokemon/${pokemon.id}`}
                        className="text-sm font-semibold text-blue-600 hover:underline"
                      >
                        View details →
                      </Link>

                      <button
                        type="button"
                        onClick={() => setCaptain(pokemon.id)}
                        disabled={isReplacing}
                        className={
                          isCaptain
                            ? "rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                            : teamActionButtonClass
                        }
                      >
                        {isCaptain ? "Captain" : "Make captain"}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleMember(pokemon.id)}
                        disabled={isReplacing}
                        className={teamActionButtonClass}
                      >
                        Remove <span className="capitalize">{pokemon.name}</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <button
            type="button"
            onClick={handleClearTeamClick}
            disabled={teamMembers.length === 0 || isReplacing}
            className={teamActionButtonClass}
          >
            Clear team
          </button>
        </section>

        {pendingMember && (
          <div
            role="region"
            aria-label="Replace team member"
            className="space-y-2.5 rounded-3xl border border-red-300 bg-white p-5 text-sm shadow-xs"
          >
            <p className="font-semibold text-slate-900">
              Your team is full (6 / 6) — choose who{" "}
              <span className="capitalize text-red-600">
                {pendingMember.name}
              </span>{" "}
              replaces:
            </p>

            <div className="flex flex-wrap gap-2">
              {teamMembers.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => replaceMember(member.id)}
                  className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                >
                  Replace <span className="capitalize">{member.name}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={cancelReplacement}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Pokémon roster
          </h2>

          <div className="flex flex-wrap items-center gap-4">
            <p role="status" className="text-sm text-slate-600">
              {sortedRoster.length} Pokémon shown
            </p>

            {!loading && sortedRoster.length > 0 && (
              <nav aria-label="Pagination" className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setOffset((prev) => Math.max(0, prev - PAGE_SIZE))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-transparent text-slate-600 transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ‹
                </button>

                {pages.map((page) => {
                  const isActive = page === currentPage;
                  return (
                    <button
                      key={page}
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setOffset((page - 1) * PAGE_SIZE)}
                      className={
                        isActive
                          ? "flex h-9 w-9 items-center justify-center rounded-full bg-red-500 text-sm font-semibold text-white"
                          : "flex h-9 w-9 items-center justify-center rounded-full bg-transparent text-sm font-medium text-slate-600 transition hover:bg-slate-200/70"
                      }
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={currentPage === maxPages}
                  onClick={() =>
                    setOffset((prev) =>
                      Math.min((maxPages - 1) * PAGE_SIZE, prev + PAGE_SIZE)
                    )
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-transparent text-slate-600 transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ›
                </button>
              </nav>
            )}
          </div>
        </div>

        {loading ? (
          <p className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-600 shadow-xs">
            Loading Pokémon…
          </p>
        ) : paginatedRoster.length === 0 ? (
          <p className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-600 shadow-xs">
            No Pokémon match these filters.
          </p>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {paginatedRoster.map((pokemon) => (
              <PokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                selected={teamIds.includes(pokemon.id)}
                isCaptain={captainId === pokemon.id}
                disableTeamActions={isReplacing}
                onTeamToggle={toggleMember}
                open={openId === pokemon.id}
                onToggle={() =>
                  setOpenId((current) =>
                    current === pokemon.id ? null : pokemon.id
                  )
                }
                footer={
                  <Link
                    to={`/pokemon/${pokemon.id}`}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Show more details →
                  </Link>
                }
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Trainer Note
        </h2>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xs">
          <TrainerNote roster={roster} />
        </div>
      </section>
    </main>
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900">
      <Header teamCount={teamIds.length} />

      <Routes>
        <Route path="/" element={rosterPage} />
        <Route
          path="/pokemon/:id"
          element={
            <PokemonPage
              roster={roster}
              teamIds={teamIds}
              captainId={captainId}
              onToggle={toggleMember}
              onSetCaptain={setCaptain}
            />
          }
        />
        <Route
          path="/pokemonPage"
          element={<Navigate to="/pokemon/1" replace />}
        />
        <Route
          path="/team"
          element={
            <Team
              members={teamMembers}
              maxMembers={MAX_TEAM}
              captainId={captainId}
              pendingPokemon={pendingMember}
              onRemove={toggleMember}
              onClear={clearTeam}
              onSetCaptain={setCaptain}
              onConfirmReplace={replaceMember}
              onCancelReplace={cancelReplacement}
            />
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />
    </div>
  );
}
