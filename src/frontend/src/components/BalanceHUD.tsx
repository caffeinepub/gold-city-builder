import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { useCollectIncome } from "../hooks/useBackend";
import type { LiveGameState } from "../hooks/useGameState";
import { formatCurrency } from "../types/game";

interface BalanceHUDProps {
  gameState: LiveGameState;
}

export function BalanceHUD({ gameState }: BalanceHUDProps) {
  const collectIncome = useCollectIncome();

  const handleCollect = () => {
    collectIncome.mutate();
  };

  return (
    <div className="px-4 py-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-6xl mx-auto">
        {/* Gold Balance */}
        <motion.div
          className="flex items-center gap-4 bg-background/60 rounded-lg p-4 border border-border glow-gold"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="w-12 h-12 rounded-full bg-primary/20 border-2 border-gold flex items-center justify-center flex-shrink-0">
            <span className="font-display font-bold text-gold text-lg">G</span>
          </div>
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs uppercase tracking-widest font-display">
              Gold Reserves
            </p>
            <p
              className={`font-display font-bold text-gold text-2xl leading-tight tabular-nums ${
                gameState.isTicking ? "income-tick" : ""
              }`}
              data-ocid="balance-gold"
            >
              {formatCurrency(gameState.gold)}
            </p>
            <p className="text-muted-foreground text-xs">
              {gameState.goldPerSec > 0
                ? `+${gameState.goldPerSec.toFixed(1)}/sec`
                : gameState.buildingCount === 0
                  ? "No buildings yet"
                  : "No gold income"}
            </p>
          </div>
        </motion.div>

        {/* Silver Balance */}
        <motion.div
          className="flex items-center gap-4 bg-background/60 rounded-lg p-4 border border-border"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="w-12 h-12 rounded-full bg-secondary/20 border-2 border-silver flex items-center justify-center flex-shrink-0">
            <span className="font-display font-bold text-silver text-lg">
              S
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs uppercase tracking-widest font-display">
              Silver Balance
            </p>
            <p
              className={`font-display font-bold text-silver text-2xl leading-tight tabular-nums ${
                gameState.isTicking ? "income-tick" : ""
              }`}
              data-ocid="balance-silver"
            >
              {formatCurrency(gameState.silver)}
            </p>
            <p className="text-muted-foreground text-xs">Secondary currency</p>
          </div>
        </motion.div>

        {/* Net Worth + Collect */}
        <motion.div
          className="flex items-center gap-4 bg-background/60 rounded-lg p-4 border border-border"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <div className="flex-1 min-w-0">
            <p className="text-muted-foreground text-xs uppercase tracking-widest font-display">
              Net Worth
            </p>
            <p
              className="font-display font-bold text-foreground text-2xl leading-tight tabular-nums"
              data-ocid="balance-networth"
            >
              {formatCurrency(gameState.netWorth)}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant="outline"
                className="border-gold/40 text-gold text-xs"
              >
                {gameState.buildingCount} assets owned
              </Badge>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCollect}
            disabled={collectIncome.isPending}
            className="border-primary/60 text-primary hover:bg-primary/10 hover:text-primary flex-shrink-0"
            data-ocid="btn-collect-income"
          >
            {collectIncome.isPending ? "…" : "Collect"}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
