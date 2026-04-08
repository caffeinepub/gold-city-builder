import { useEffect, useRef, useState } from "react";
import { useCatalog, useCollectIncome, usePlayerState } from "./useBackend";

export interface LiveGameState {
  gold: bigint;
  silver: bigint;
  goldPerSec: number;
  silverPerSec: number;
  netWorth: bigint;
  buildingCount: number;
  isTicking: boolean;
}

// Income is collected every 10s on the backend; display per-second rate
const COLLECTION_INTERVAL_SECS = 10;

export function useGameState(): LiveGameState {
  const { data: playerState } = usePlayerState();
  const { data: catalog } = useCatalog();
  const collectIncome = useCollectIncome();
  const [isTicking, setIsTicking] = useState(false);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const collectMutate = collectIncome.mutate;

  // Collect income every 10 seconds
  useEffect(() => {
    if (!playerState) return;
    const interval = setInterval(() => {
      collectMutate();
      setIsTicking(true);
      setTimeout(() => setIsTicking(false), 700);
    }, COLLECTION_INTERVAL_SECS * 1000);
    tickRef.current = interval;
    return () => clearInterval(interval);
  }, [playerState, collectMutate]);

  const buildings = playerState?.buildings ?? [];
  const gold = playerState?.gold ?? 0n;
  const silver = playerState?.silver ?? 0n;

  // Calculate income rates from owned buildings × their catalog bonuses
  let totalGoldBonus = 0n;
  let totalSilverBonus = 0n;
  if (catalog && buildings.length > 0) {
    const defByKind = new Map(catalog.map((d) => [d.kind, d]));
    for (const owned of buildings) {
      const def = defByKind.get(owned.kind);
      if (def) {
        totalGoldBonus += def.goldIncomeBonus;
        totalSilverBonus += def.silverIncomeBonus;
      }
    }
  }

  // Per-second rates (backend accumulates over 10s intervals)
  const goldPerSec = Number(totalGoldBonus) / COLLECTION_INTERVAL_SECS;
  const silverPerSec = Number(totalSilverBonus) / COLLECTION_INTERVAL_SECS;

  // Net worth = gold + (silver / 10) as rough estimate
  const netWorth = gold + silver / 10n;

  return {
    gold,
    silver,
    goldPerSec,
    silverPerSec,
    netWorth,
    buildingCount: buildings.length,
    isTicking,
  };
}
