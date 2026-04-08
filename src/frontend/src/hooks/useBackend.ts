import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createActor } from "../backend";
import type { BuildingKind, PlayerState } from "../backend.d.ts";

export function usePlayerState() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PlayerState>({
    queryKey: ["playerState"],
    queryFn: async () => {
      if (!actor)
        return {
          gold: 0n,
          silver: 0n,
          lastCollectedAt: 0n,
          buildings: [],
        } as PlayerState;
      return actor.getState();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000,
  });
}

export function useCatalog() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["catalog"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCatalog();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePurchaseBuilding() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (kind: BuildingKind) => {
      if (!actor) throw new Error("No actor");
      return actor.purchaseBuilding(kind);
    },
    onSuccess: (result) => {
      if (result.__kind__ === "ok") {
        queryClient.setQueryData(["playerState"], result.ok);
        toast.success("Purchase complete!", { duration: 3000 });
      } else if (result.__kind__ === "insufficientFunds") {
        toast.error("Insufficient funds — earn more gold & silver first.", {
          duration: 4000,
        });
      } else {
        toast.error("Building not found.", { duration: 3000 });
      }
    },
    onError: () => {
      toast.error("Purchase failed. Try again.", { duration: 3000 });
    },
  });
}

export function useSellBuilding() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (buildingId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.sellBuilding(buildingId);
    },
    onSuccess: (result) => {
      if (result.__kind__ === "ok") {
        queryClient.setQueryData(["playerState"], result.ok);
        toast.success("Sold for 80% refund.", { duration: 3000 });
      } else {
        toast.error("You don't own that building.", { duration: 3000 });
      }
    },
    onError: () => {
      toast.error("Sell failed. Try again.", { duration: 3000 });
    },
  });
}

export function useCollectIncome() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.collectIncome();
    },
    onSuccess: (state) => {
      queryClient.setQueryData(["playerState"], state);
    },
  });
}
