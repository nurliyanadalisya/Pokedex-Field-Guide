import { useEffect, useState } from "react";

const NOTE_KEY = "pokedex-notes-v1";

const secondaryButtonClass =
  "rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-sm font-semibold text-[#1E293B] transition hover:bg-[#F4F6F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF5350]";

const fieldClass =
  "block w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1E293B] aria-invalid:border-[#EF5350] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF5350]";

export default function TrainerNote({ roster = [] }) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [pokemonId, setPokemonId] = useState("");
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filterPokemonId, setFilterPokemonId] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const trimmedNote = draft.trim();

  const [savedNote, setSavedNote] = useState(() => {
    try {
      const stored = localStorage.getItem(NOTE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(NOTE_KEY, JSON.stringify(savedNote));
    } catch {
    }
  }, [savedNote]);

  function handleSubmit(event) {
    event.preventDefault();

    const cleanTitle = title.trim();

    if (pokemonId === "") {
      setError("Choose a Pokémon.");
      return;
    }

    if (cleanTitle.length < 3 || cleanTitle.length > 30) {
      setError("Title must be 3–30 characters.");
      return;
    }

    if (trimmedNote.length < 5 || trimmedNote.length > 80) {
      setError("Write between 5 and 80 characters.");
      return;
    }

    const duplicate = savedNote.find(
      (item) =>
        item.id !== editingId &&
        item.pokemonId === Number(pokemonId) &&
        item.title.toLowerCase() === cleanTitle.toLowerCase()
    );
    if (duplicate) {
      setError("That Pokémon already has a note with that title.");
      return;
    }

    if (editingId !== null) {
      setSavedNote((current) =>
        current.map((item) =>
          item.id === editingId
            ? {
                ...item,
                pokemonId: Number(pokemonId),
                title: cleanTitle,
                text: trimmedNote,
              }
            : item
        )
      );
      setEditingId(null);
    } else {
      const newNote = {
        id: Date.now(),
        pokemonId: Number(pokemonId),
        title: cleanTitle,
        text: trimmedNote,
      };
      setSavedNote((current) => [newNote, ...current]);
    }

    setError("");
    setPokemonId("");
    setTitle("");
    setDraft("");
    setConfirmDeleteId(null);
  }

  function startEdit(item) {
    setEditingId(item.id);
    setPokemonId(String(item.pokemonId));
    setTitle(item.title);
    setDraft(item.text);
    setError("");
    setConfirmDeleteId(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setPokemonId("");
    setTitle("");
    setDraft("");
    setError("");
  }

  function deleteNote(id) {
    setSavedNote((current) => current.filter((item) => item.id !== id));
    setConfirmDeleteId(null);
    if (editingId === id) {
      cancelEdit();
    }
  }

  const visibleNotes =
    filterPokemonId === ""
      ? savedNote
      : savedNote.filter((item) => item.pokemonId === Number(filterPokemonId));

  return (
    <section className="space-y-5 rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold tracking-tight text-[#1E293B]">
          Trainer note
        </h2>
        {editingId !== null && (
          <span className="rounded-full bg-[#3B82F6]/10 px-3 py-1 text-xs font-semibold text-[#3B82F6]">
            Editing note
          </span>
        )}
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="note-pokemon"
              className="block text-sm font-semibold text-[#1E293B]"
            >
              Pokémon
            </label>
            <select
              id="note-pokemon"
              className={fieldClass}
              value={pokemonId}
              onChange={(event) => setPokemonId(event.target.value)}
              aria-invalid={Boolean(error && pokemonId === "")}
            >
              <option value="">Choose a Pokémon</option>
              {roster.map((pokemon) => (
                <option key={pokemon.id} value={pokemon.id}>
                  #{pokemon.id} {pokemon.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="note-title"
              className="block text-sm font-semibold text-[#1E293B]"
            >
              Title
            </label>
            <input
              id="note-title"
              className={fieldClass}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Gym matchup"
              aria-invalid={Boolean(error && (title.trim().length < 3 || title.trim().length > 30))}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="note"
            className="block text-sm font-semibold text-[#1E293B]"
          >
            Note
          </label>
          <textarea
            id="note"
            rows={3}
            className={`${fieldClass} resize-y`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-describedby={error ? "note-error note-count" : "note-count"}
            aria-invalid={Boolean(error)}
          />
          {error && (
            <p
              id="note-error"
              role="alert"
              className="text-sm font-medium text-[#EF5350]"
            >
              {error}
            </p>
          )}
          <p id="note-count" className="text-sm text-[#64748B]">
            {trimmedNote.length} / 80 characters
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-xl bg-[#EF5350] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF5350]"
          >
            {editingId !== null ? "Save changes" : "Save note"}
          </button>

          {(editingId !== null || title || draft || error) && (
            <button
              type="button"
              onClick={cancelEdit}
              className={secondaryButtonClass}
            >
              {editingId !== null ? "Cancel edit" : "Clear"}
            </button>
          )}
        </div>
      </form>

      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#E2E8F0] pt-4">
        <div className="w-full max-w-xs space-y-1.5">
          <label
            htmlFor="note-filter"
            className="block text-xs font-semibold uppercase tracking-wide text-[#64748B]"
          >
            Filter by Pokémon
          </label>
          <select
            id="note-filter"
            className={fieldClass}
            value={filterPokemonId}
            onChange={(event) => setFilterPokemonId(event.target.value)}
          >
            <option value="">All Pokémon</option>
            {roster.map((pokemon) => (
              <option key={pokemon.id} value={pokemon.id}>
                #{pokemon.id} {pokemon.name}
              </option>
            ))}
          </select>
        </div>

        <p role="status" className="text-sm text-[#64748B]">
          Saved notes:{" "}
          <strong className="font-semibold text-[#1E293B]">
            {visibleNotes.length}
          </strong>{" "}
          of {savedNote.length}
        </p>
      </div>

      {visibleNotes.length === 0 ? (
        <p
          role="status"
          className="rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8] p-4 text-sm text-[#64748B]"
        >
          None yet
        </p>
      ) : (
        <ul className="space-y-2.5">
          {visibleNotes.map((item) => {
            const matchedPokemon = roster.find((p) => p.id === item.pokemonId);

            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1 text-sm text-[#1E293B]">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="font-semibold">{item.title}</strong>
                    {matchedPokemon && (
                      <span className="rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-medium capitalize text-[#64748B]">
                        {matchedPokemon.name}
                      </span>
                    )}
                  </div>
                  <p className="wrap-anywhere whitespace-pre-wrap text-[#64748B]">
                    {item.text}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className={secondaryButtonClass}
                  >
                    Edit
                  </button>

                  {confirmDeleteId === item.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className={secondaryButtonClass}
                      >
                        Keep note
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNote(item.id)}
                        className="rounded-xl bg-[#EF5350] px-3.5 py-2 text-sm font-semibold text-white transition hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF5350]"
                      >
                        Confirm delete
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className={secondaryButtonClass}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}