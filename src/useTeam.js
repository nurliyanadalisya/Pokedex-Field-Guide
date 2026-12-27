import { useEffect, useState } from "react";

const TEAM_STORAGE_KEY = "pokedex.team.v1";
const MAX_TEAM_SIZE = 6;

function normalizeTeamState(raw, validIds) {
  if (!raw || typeof raw !== "object") {
    return { teamIds: [], captainId: null };
  }

  const rawIds = Array.isArray(raw.teamIds) ? raw.teamIds : [];
  const teamIds = [];

  for (const id of rawIds) {
    if (typeof id !== "number") continue;
    if (validIds && validIds.size > 0 && !validIds.has(id)) continue;
    if (teamIds.includes(id)) continue;
    teamIds.push(id);
    if (teamIds.length === MAX_TEAM_SIZE) break;
  }

  const captainId =
    typeof raw.captainId === "number" && teamIds.includes(raw.captainId)
      ? raw.captainId
      : null;

  return { teamIds, captainId };
}

function readStoredTeam(validIds) {
  try {
    const saved = localStorage.getItem(TEAM_STORAGE_KEY);
    if (!saved) return { teamIds: [], captainId: null };
    return normalizeTeamState(JSON.parse(saved), validIds);
  } catch {
    return { teamIds: [], captainId: null };
  }
}

export default function useTeam(roster = []) {
  const validIds = new Set(roster.map((pokemon) => pokemon.id));

  const [teamState, setTeamState] = useState(() => readStoredTeam(validIds));
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(
      TEAM_STORAGE_KEY,
      JSON.stringify({
        teamIds: teamState.teamIds,
        captainId: teamState.captainId,
      })
    );
  }, [teamState.teamIds, teamState.captainId]);

  function toggleMember(id) {
    if (pendingId !== null) return;

    if (!teamState.teamIds.includes(id) && teamState.teamIds.length >= MAX_TEAM_SIZE) {
      setPendingId(id);
      return;
    }

    setTeamState((current) => {
      if (current.teamIds.includes(id)) {
        const nextIds = current.teamIds.filter((memberId) => memberId !== id);
        const nextCaptain = current.captainId === id ? null : current.captainId;
        return { teamIds: nextIds, captainId: nextCaptain };
      }

      if (current.teamIds.length >= MAX_TEAM_SIZE) {
        return current;
      }

      return {
        teamIds: [...current.teamIds, id],
        captainId: current.captainId,
      };
    });
  }

  function replaceMember(targetId) {
    if (pendingId === null) return;

    setTeamState((current) => {
      const targetIndex = current.teamIds.indexOf(targetId);
      if (targetIndex === -1) return current;

      const nextIds = current.teamIds.map((memberId, index) =>
        index === targetIndex ? pendingId : memberId
      );
      const nextCaptain =
        current.captainId === targetId ? null : current.captainId;

      return { teamIds: nextIds, captainId: nextCaptain };
    });

    setPendingId(null);
  }

  function cancelReplacement() {
    setPendingId(null);
  }

  function setCaptain(id) {
    if (pendingId !== null) return;

    setTeamState((current) => {
      if (!current.teamIds.includes(id)) return current;
      return { ...current, captainId: id };
    });
  }

  function clearTeam() {
    if (pendingId !== null) return;
    setTeamState({ teamIds: [], captainId: null });
  }

  return {
    teamIds: teamState.teamIds,
    captainId: teamState.captainId,
    pendingId,
    toggleMember,
    replaceMember,
    cancelReplacement,
    setCaptain,
    clearTeam,
  };
}