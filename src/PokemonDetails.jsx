import { useEffect, useState } from "react";

const ENDPOINT = "https://pokeapi.co/api/v2/pokemon";
const buttonClass =
  "rounded border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-50";

function getFactStorageKey(id) {
  return `pokedex-facts-${id}`;
}

function readCachedEntry(id) {
  try {
    const raw = localStorage.getItem(getFactStorageKey(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.data) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function PokemonDetails({ id }) {
  const initialCache = readCachedEntry(id);

  const [data, setData] = useState(() => initialCache?.data ?? null);
  const [fetchedAt, setFetchedAt] = useState(() => initialCache?.fetchedAt ?? null);
  const [source, setSource] = useState(() => (initialCache ? "Saved copy" : null));
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    const cached = readCachedEntry(id);
    const hasCachedData = Boolean(cached?.data);

    if (hasCachedData) {
      setData(cached.data);
      setFetchedAt(cached.fetchedAt ?? null);
      setSource((current) => current ?? "Saved copy");
      if (attempt > 0) {
        setRefreshing(true);
      }
    } else if (attempt > 0) {
      setData(null);
    }
    setError("");

    async function loadDetails() {
      try {
        const response = await fetch(`${ENDPOINT}/${id}/`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        if (ignore) return;

        const timestamp = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });

        const payload = { data: result, fetchedAt: timestamp };
        localStorage.setItem(getFactStorageKey(id), JSON.stringify(payload));

        setData(result);
        setFetchedAt(timestamp);
        setSource("Live");
        setError("");
      } catch (err) {
        if (err?.name === "AbortError" || ignore) return;

        if (hasCachedData) {
          setError("Could not refresh details. Showing saved copy.");
        } else {
          setError("Could not load Pokémon details.");
        }
      } finally {
        if (!ignore) {
          setRefreshing(false);
        }
      }
    }

    loadDetails();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [id, attempt]);

  function retry() {
    setError("");
    setAttempt((previous) => previous + 1);
  }

  if (error && !data) {
    return (
      <div className="space-y-2">
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
        <button type="button" onClick={retry} className={buttonClass}>
          Try again
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <p role="status" className="text-sm text-stone-600">
        Loading Pokémon details…
      </p>
    );
  }

  const heightMeters = (data.height / 10).toFixed(1);
  const weightKg = (data.weight / 10).toFixed(1);
  const primaryType = data.types?.[0]?.type?.name ?? "unknown";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
        <span className="font-semibold text-stone-800">
          {source ?? "Saved copy"}
        </span>
        {fetchedAt && <span>Last fetched: {fetchedAt}</span>}
      </div>

      <dl className="grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt className="text-xs text-stone-500">Height</dt>
          <dd className="font-medium">{heightMeters} m</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Weight</dt>
          <dd className="font-medium">{weightKg} kg</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Primary type</dt>
          <dd className="font-medium capitalize">{primaryType}</dd>
        </div>
      </dl>

      {error && (
        <p role="alert" className="text-xs font-medium text-amber-700">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={retry}
        disabled={refreshing}
        className={buttonClass}
      >
        {refreshing ? "Refreshing…" : "Refresh facts"}
      </button>
    </div>
  );
}