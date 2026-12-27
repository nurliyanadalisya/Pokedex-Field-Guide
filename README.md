# Pokédex Field Guide

A multi-page React + Vite Pokédex and Team Builder powered by PokéAPI.

## Features
- **Field Guide/Roster (`/`)**: Browse Kanto Pokémon (12 per page), search by name or Pokédex number, filter by all 18 types, sort by number or name, and quick-add/remove team members.
- **Pokémon Detail (`/pokemon/:id`)**: Artwork, types, description, height, weight, abilities, habitat, all six base stats, defensive type matchups, evolution chain, and training facts.
- **Team Builder (`/team`)**: Six-slot team saved in `localStorage` (`pokedex.team.v1`), duplicate prevention, team replacement when full, confirmation dialog before clearing, and live analysis (average base stat total, 6-stat averages, super-effective coverage out of 18, and shared weaknesses).

## Routes
- `/` — Field Guide/Roster
- `/pokemon/:id` — Pokémon Detail
- `/team` — Team Builder

## Tech Stack & Data Source
- React, React Router, Vite, Tailwind CSS
- Live data from [PokéAPI](https://pokeapi.co/)

## How to Run Locally 
```bash
npm install
npm run dev

## Live URL 
- Production: https://yana-pokedex-field-guide.vercel.app/
