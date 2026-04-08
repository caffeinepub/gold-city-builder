export type {
  BuildingDef,
  BuildingKind,
  OwnedBuilding,
  PlayerState,
  PurchaseResult,
  SellResult,
} from "../backend.d.ts";
export { BuildingKind as BuildingKindEnum } from "../backend";

export interface BuildingCategory {
  label: string;
  kinds: import("../backend.d.ts").BuildingKind[];
  icon: string;
}

export interface IncomeTickEvent {
  id: string;
  goldAmount: bigint;
  silverAmount: bigint;
  timestamp: number;
}

export const BUILDING_CATEGORIES: BuildingCategory[] = [
  {
    label: "Houses",
    kinds: [
      "SmallHouse" as import("../backend.d.ts").BuildingKind,
      "MediumHouse" as import("../backend.d.ts").BuildingKind,
      "MansionHouse" as import("../backend.d.ts").BuildingKind,
    ],
    icon: "🏠",
  },
  {
    label: "Vehicles",
    kinds: [
      "Sedan" as import("../backend.d.ts").BuildingKind,
      "Muscle" as import("../backend.d.ts").BuildingKind,
      "Supercar" as import("../backend.d.ts").BuildingKind,
    ],
    icon: "🚗",
  },
  {
    label: "Shops",
    kinds: [
      "ConvenienceStore" as import("../backend.d.ts").BuildingKind,
      "Boutique" as import("../backend.d.ts").BuildingKind,
      "Mall" as import("../backend.d.ts").BuildingKind,
    ],
    icon: "🏪",
  },
];

export const BUILDING_ICONS: Record<string, string> = {
  SmallHouse: "🏡",
  MediumHouse: "🏘",
  MansionHouse: "🏰",
  Sedan: "🚗",
  Muscle: "🏎",
  Supercar: "🚀",
  ConvenienceStore: "🏪",
  Boutique: "👜",
  Mall: "🏬",
};

export function formatCurrency(value: bigint): string {
  const n = Number(value);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}
