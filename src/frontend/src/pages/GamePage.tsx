import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { BuildingDef, OwnedBuilding } from "../backend.d.ts";
import type { BuildingKind } from "../backend.d.ts";
import {
  useCatalog,
  usePurchaseBuilding,
  useSellBuilding,
} from "../hooks/useBackend";
import { usePlayerState } from "../hooks/useBackend";
import {
  BUILDING_CATEGORIES,
  BUILDING_ICONS,
  formatCurrency,
} from "../types/game";

function BuildingCard({
  def,
  owned,
  onBuy,
  isPending,
}: {
  def: BuildingDef;
  owned: number;
  onBuy: (kind: BuildingKind) => void;
  isPending: boolean;
}) {
  const icon = BUILDING_ICONS[def.kind] ?? "🏗";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-card border-border hover:border-primary/40 transition-smooth group overflow-hidden">
        {/* Card header with icon and name */}
        <div className="p-4 pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{icon}</span>
              <div>
                <h3 className="font-display font-bold text-foreground text-sm leading-tight">
                  {def.name}
                </h3>
                <p className="text-muted-foreground text-xs line-clamp-2 mt-0.5">
                  {def.description}
                </p>
              </div>
            </div>
            {owned > 0 && (
              <Badge className="bg-primary/20 text-gold border-gold/40 text-xs flex-shrink-0">
                ×{owned}
              </Badge>
            )}
          </div>
        </div>

        {/* Income bonus */}
        <div className="px-4 pb-2 flex items-center gap-3">
          {def.goldIncomeBonus > 0n && (
            <span className="text-xs text-gold font-mono">
              +{formatCurrency(def.goldIncomeBonus)} G/cycle
            </span>
          )}
          {def.silverIncomeBonus > 0n && (
            <span className="text-xs text-silver font-mono">
              +{formatCurrency(def.silverIncomeBonus)} S/cycle
            </span>
          )}
        </div>

        {/* Cost + Buy button */}
        <div className="px-4 pb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            {def.goldCost > 0n && (
              <span className="font-mono text-gold font-bold">
                G {formatCurrency(def.goldCost)}
              </span>
            )}
            {def.silverCost > 0n && (
              <span className="font-mono text-silver font-bold">
                S {formatCurrency(def.silverCost)}
              </span>
            )}
          </div>
          <Button
            size="sm"
            onClick={() => onBuy(def.kind)}
            disabled={isPending}
            className="bg-primary/20 border border-gold/60 text-gold hover:bg-primary/40 hover:border-gold transition-smooth text-xs h-7 px-3"
            data-ocid={`btn-buy-${def.kind}`}
          >
            {isPending ? "…" : "BUY"}
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

function InventoryItem({
  building,
  onSell,
  isPending,
}: {
  building: OwnedBuilding;
  onSell: (id: bigint) => void;
  isPending: boolean;
}) {
  const icon = BUILDING_ICONS[building.kind] ?? "🏗";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="flex items-center justify-between gap-3 p-3 rounded-lg bg-background/60 border border-border hover:border-border/80 transition-smooth"
      data-ocid={`inventory-item-${building.id}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-lg flex-shrink-0">{icon}</span>
        <div className="min-w-0">
          <p className="text-foreground text-sm font-display font-semibold truncate">
            {building.kind.replace(/([A-Z])/g, " $1").trim()}
          </p>
          <p className="text-muted-foreground text-xs">
            ID #{String(building.id)}
          </p>
        </div>
      </div>
      <Button
        size="sm"
        variant="outline"
        onClick={() => onSell(building.id)}
        disabled={isPending}
        className="border-destructive/50 text-destructive hover:bg-destructive/10 text-xs h-7 px-2 flex-shrink-0"
        data-ocid={`btn-sell-${building.id}`}
      >
        {isPending ? "…" : "SELL 80%"}
      </Button>
    </motion.div>
  );
}

export function GamePage() {
  const { data: catalog, isLoading: catalogLoading } = useCatalog();
  const { data: playerState, isLoading: stateLoading } = usePlayerState();
  const purchaseBuilding = usePurchaseBuilding();
  const sellBuilding = useSellBuilding();
  const [activeCategory, setActiveCategory] = useState("Houses");

  const buildings = playerState?.buildings ?? [];

  const ownedCountByKind = buildings.reduce<Record<string, number>>(
    (acc, b) => {
      acc[b.kind] = (acc[b.kind] ?? 0) + 1;
      return acc;
    },
    {},
  );

  const getCategoryDefs = (categoryLabel: string) => {
    const cat = BUILDING_CATEGORIES.find((c) => c.label === categoryLabel);
    if (!cat || !catalog) return [];
    return cat.kinds
      .map((k) => catalog.find((d) => d.kind === k))
      .filter(Boolean) as BuildingDef[];
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Stats + Inventory */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Empire Stats */}
          <Card className="bg-card border-border">
            <div className="p-4 border-b border-border">
              <h2 className="font-display font-bold text-foreground tracking-wider text-xs uppercase">
                Empire Stats & Income
              </h2>
            </div>
            <div className="p-4 grid grid-cols-2 gap-3">
              {[
                {
                  label: "Total Assets",
                  value: String(buildings.length),
                  icon: "🏗",
                },
                {
                  label: "Houses Owned",
                  value: String(
                    buildings.filter((b) => b.kind.includes("House")).length,
                  ),
                  icon: "🏠",
                },
                {
                  label: "Vehicles Owned",
                  value: String(
                    buildings.filter((b) =>
                      ["Sedan", "Muscle", "Supercar"].includes(b.kind),
                    ).length,
                  ),
                  icon: "🚗",
                },
                {
                  label: "Shops Owned",
                  value: String(
                    buildings.filter((b) =>
                      ["ConvenienceStore", "Boutique", "Mall"].includes(b.kind),
                    ).length,
                  ),
                  icon: "🏪",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-background/60 rounded-lg p-3 border border-border"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-base">{stat.icon}</span>
                    <span className="text-muted-foreground text-xs">
                      {stat.label}
                    </span>
                  </div>
                  <p className="font-display font-bold text-foreground text-xl tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Inventory */}
          <Card className="bg-card border-border flex-1">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-display font-bold text-foreground tracking-wider text-xs uppercase">
                Your Inventory
              </h2>
              <Badge
                variant="outline"
                className="text-xs border-border text-muted-foreground"
              >
                {buildings.length} items
              </Badge>
            </div>
            <div className="p-3 flex flex-col gap-2 max-h-80 overflow-y-auto">
              {stateLoading ? (
                <>
                  <Skeleton className="h-14 w-full rounded-lg" />
                  <Skeleton className="h-14 w-full rounded-lg" />
                  <Skeleton className="h-14 w-full rounded-lg" />
                </>
              ) : buildings.length === 0 ? (
                <div className="py-8 text-center" data-ocid="inventory-empty">
                  <span className="text-4xl">🏙</span>
                  <p className="text-muted-foreground text-sm mt-2">
                    No assets yet
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Buy from the marketplace to grow your empire
                  </p>
                </div>
              ) : (
                <AnimatePresence>
                  {buildings.map((b) => (
                    <InventoryItem
                      key={String(b.id)}
                      building={b}
                      onSell={(id) => sellBuilding.mutate(id)}
                      isPending={
                        sellBuilding.isPending &&
                        sellBuilding.variables === b.id
                      }
                    />
                  ))}
                </AnimatePresence>
              )}
            </div>
          </Card>
        </div>

        {/* Right: Marketplace */}
        <div className="lg:col-span-3">
          <Card className="bg-card border-border">
            <div className="p-4 border-b border-border">
              <h2 className="font-display font-bold text-foreground tracking-wider text-xs uppercase">
                Marketplace / Empire Assets
              </h2>
              <p className="text-muted-foreground text-xs mt-0.5">
                Purchase assets to grow your passive income
              </p>
            </div>
            <div className="p-4">
              <Tabs value={activeCategory} onValueChange={setActiveCategory}>
                <TabsList className="bg-background/60 border border-border w-full mb-4">
                  {BUILDING_CATEGORIES.map((cat) => (
                    <TabsTrigger
                      key={cat.label}
                      value={cat.label}
                      className="flex-1 text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-gold"
                      data-ocid={`tab-${cat.label.toLowerCase()}`}
                    >
                      {cat.icon} {cat.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {BUILDING_CATEGORIES.map((cat) => (
                  <TabsContent key={cat.label} value={cat.label}>
                    {catalogLoading ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Skeleton className="h-36 w-full rounded-lg" />
                        <Skeleton className="h-36 w-full rounded-lg" />
                        <Skeleton className="h-36 w-full rounded-lg" />
                      </div>
                    ) : (
                      <div
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                        data-ocid={`shop-grid-${cat.label.toLowerCase()}`}
                      >
                        {getCategoryDefs(cat.label).map((def) => (
                          <BuildingCard
                            key={def.kind}
                            def={def}
                            owned={ownedCountByKind[def.kind] ?? 0}
                            onBuy={(kind) => purchaseBuilding.mutate(kind)}
                            isPending={
                              purchaseBuilding.isPending &&
                              purchaseBuilding.variables === def.kind
                            }
                          />
                        ))}
                        {getCategoryDefs(cat.label).length === 0 && (
                          <div className="col-span-2 py-8 text-center text-muted-foreground text-sm">
                            No items in this category
                          </div>
                        )}
                      </div>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
