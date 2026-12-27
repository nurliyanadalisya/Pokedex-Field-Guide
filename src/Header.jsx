import { NavLink, Link } from "react-router";

const baseNavClass = "rounded-full px-4 py-1.5 text-sm font-medium transition";

function getNavClass({ isActive }) {
  return isActive
    ? `${baseNavClass} bg-[#3B82F6]/10 font-semibold text-[#3B82F6]`
    : `${baseNavClass} text-[#64748B] hover:bg-[#F4F6F8] hover:text-[#1E293B]`;
}

export default function Header({ teamCount = 0 }) {
  return (
    <header className="w-full max-w-none border-b border-[#E2E8F0] bg-[#FFFFFF] lg:sticky lg:top-0 lg:z-10">
      <div className="flex w-full max-w-none flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[#1E293B]"
        >
          Pokédex
        </Link>

        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end className={getNavClass}>
            Roster
          </NavLink>
          <NavLink to="/pokemonPage" className={getNavClass}>
            Pokémon
          </NavLink>
          <NavLink to="/team" className={getNavClass}>
            Team ({teamCount})
          </NavLink>
        </nav>
      </div>
    </header>
  );
}