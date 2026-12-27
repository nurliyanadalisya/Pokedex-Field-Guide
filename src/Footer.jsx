export default function Footer() {
  return (
    <footer className="w-full max-w-none border-t border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="flex w-full max-w-none flex-col gap-2 px-4 py-5 text-sm text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
        <p>@2026 Liyana</p>
        <p>
          Data and artwork from{" "}
          <a
            href="https://pokeapi.co"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#1E293B] underline hover:text-[#3B82F6]"
          >
            PokéAPI
          </a>
        </p>
      </div>
    </footer>
  );
}