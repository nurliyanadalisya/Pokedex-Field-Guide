import { Link } from "react-router";

const buttonClass =
  "rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#1E293B] hover:bg-[#F4F6F8] disabled:cursor-not-allowed disabled:opacity-40";

export default function Team({
  members = [],
  maxMembers = 6,
  onRemove,
  onClear,
  captainId = null,
  onSetCaptain,
  pendingPokemon = null,
  onConfirmReplace,
  onCancelReplace,
}) {
  const isReplacing = Boolean(pendingPokemon);

  function handleClearClick() {
    if (members.length === 0 || isReplacing) return;
    if (window.confirm("Remove every Pokémon from your team?")) {
      onClear?.();
    }
  }

  return (
    <main className="w-full max-w-none flex-1 space-y-6 px-4 py-8 text-left sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/"
            className="text-sm font-semibold text-[#3B82F6] hover:underline"
          >
            ← Back to roster
          </Link>
          <h1 className="mt-1 text-4xl font-bold text-[#1E293B]">Your Team</h1>
          <p className="text-sm text-[#64748B]">
            Team count: {members.length} / {maxMembers}
          </p>
        </div>

        <button
          type="button"
          onClick={handleClearClick}
          disabled={members.length === 0 || isReplacing}
          className={buttonClass}
        >
          Clear team
        </button>
      </div>

      {pendingPokemon && (
        <div className="space-y-3 rounded-2xl border border-[#EF5350]/40 bg-[#FFFFFF] p-4 text-sm">
          <p className="font-semibold text-[#1E293B]">
            Team is full — choose who{" "}
            <span className="capitalize text-[#EF5350]">
              {pendingPokemon.name}
            </span>{" "}
            replaces:
          </p>
          <div className="flex flex-wrap gap-2">
            {members.map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => onConfirmReplace?.(member.id)}
                className="rounded-lg bg-[#EF5350] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Replace <span className="capitalize">{member.name}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={onCancelReplace}
              className={buttonClass}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {members.length === 0 ? (
        <div className="rounded-3xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-sm text-[#64748B]">
          No Pokémon on your team yet.{" "}
          <Link to="/" className="font-semibold text-[#3B82F6] hover:underline">
            Go pick some →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {members.map((pokemon) => {
            const isCaptain = pokemon.id === captainId;
            const imageSrc =
              pokemon.sprite ||
              pokemon.image ||
              pokemon.artwork ||
              `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png`;

            return (
              <article
                key={pokemon.id}
                className={`flex flex-col justify-between rounded-3xl border bg-[#FFFFFF] p-5 shadow-xs ${
                  isCaptain ? "border-[#3B82F6] ring-1 ring-[#3B82F6]" : "border-[#E2E8F0]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                    <span>#{pokemon.id}</span>
                    {isCaptain && (
                      <span className="rounded-full bg-[#EF5350] px-2.5 py-0.5 text-white">
                        Captain
                      </span>
                    )}
                  </div>

                  <div className="flex h-40 w-full items-center justify-center rounded-2xl bg-[#F4F6F8] p-4">
                    <img
                      src={imageSrc}
                      alt={pokemon.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  <h2 className="text-2xl font-bold capitalize text-[#1E293B]">
                    {pokemon.name}
                  </h2>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRemove?.(pokemon.id)}
                      disabled={isReplacing}
                      className="rounded-xl bg-[#1E293B] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Remove from team
                    </button>

                    <button
                      type="button"
                      onClick={() => onSetCaptain?.(pokemon.id)}
                      disabled={isReplacing}
                      className={buttonClass}
                    >
                      {isCaptain ? "Captain" : "Make captain"}
                    </button>
                  </div>

                  <Link
                    to={`/pokemon/${pokemon.id}`}
                    className="text-xs font-semibold text-[#3B82F6] hover:underline"
                  >
                    Show details →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}