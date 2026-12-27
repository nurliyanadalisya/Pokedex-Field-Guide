import PokemonDetails from "./PokemonDetails.jsx";

export default function PokemonCard({
  pokemon,
  selected,
  isCaptain,
  disableTeamActions,
  onTeamToggle,
  onSetCaptain,
  open = false,
  onToggle,
  showDetailsButton = true,
  footer = null,
}) {
  if (!pokemon) return null;

  const isSelected = Boolean(selected);

  const primaryType = (
    pokemon.primaryType ||
    pokemon.types?.[0] ||
    pokemon.type ||
    "normal"
  ).toLowerCase();

  let badgeColor = "bg-gray-200 text-gray-800";

  if (primaryType === "grass") {
    badgeColor = "bg-green-100 text-green-800";
  } else if (primaryType === "fire") {
    badgeColor = "bg-red-100 text-red-800";
  } else if (primaryType === "water") {
    badgeColor = "bg-blue-100 text-blue-800";
  } else if (primaryType === "electric") {
    badgeColor = "bg-amber-100 text-amber-800";
  } else if (primaryType === "rock") {
    badgeColor = "bg-stone-200 text-stone-800";
  }

  let cardStyle = "border-[#E2E8F0] bg-[#FFFFFF]";

  if (isSelected) {
    cardStyle = "border-[#3B82F6] bg-[#3B82F6]/5";
  }

  return (
    <article className={`rounded-3xl border p-5 shadow-xs transition ${cardStyle}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[#64748B]">#{pokemon.id}</p>
        {isCaptain && (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            Captain
          </span>
        )}
      </div>

      {pokemon.picture && (
        <div className="my-3 flex h-36 items-center justify-center rounded-2xl bg-[#F4F6F8]">
          <img
            src={pokemon.picture}
            alt={pokemon.name}
            className="h-28 w-28 object-contain"
          />
        </div>
      )}

      <h2 className="text-xl font-bold capitalize text-[#1E293B]">
        {pokemon.name}
      </h2>

      <span
        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeColor}`}
      >
        {primaryType}
      </span>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={isSelected}
          disabled={disableTeamActions}
          onClick={() => onTeamToggle?.(pokemon.id)}
          className="rounded-lg bg-[#1E293B] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSelected ? "Remove from team" : "Add to team"}
        </button>

        {showDetailsButton ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={onToggle}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#1E293B] hover:bg-[#F4F6F8]"
          >
            {open ? "Hide details" : "Show details"}
          </button>
        ) : (
          onSetCaptain &&
          !isCaptain && (
            <button
              type="button"
              aria-label={`Make ${pokemon.name} captain`}
              onClick={() => onSetCaptain(pokemon.id)}
              disabled={disableTeamActions}
              className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#1E293B] hover:bg-[#F4F6F8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Make captain
            </button>
          )
        )}
      </div>

      <p className="mt-2 text-sm font-medium text-[#64748B]">
        {isSelected ? "On your team" : "Not selected"}
      </p>

      {open && (
        <div className="mt-3 rounded-2xl border border-[#E2E8F0] bg-[#F4F6F8] p-4">
          <PokemonDetails id={pokemon.id} />
        </div>
      )}

      {footer && (
        <div className="mt-3 flex justify-end border-t border-[#E2E8F0] pt-3">
          {footer}
        </div>
      )}
    </article>
  );
}