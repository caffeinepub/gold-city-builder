import { Toaster } from "@/components/ui/sonner";
import { useGameState } from "../hooks/useGameState";
import { BalanceHUD } from "./BalanceHUD";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const gameState = useGameState();

  return (
    <div className="min-h-screen bg-background flex flex-col font-body">
      {/* Top Nav Bar */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <span className="text-primary-foreground font-display font-bold text-sm">
                G
              </span>
            </div>
            <div>
              <h1 className="font-display font-bold text-foreground tracking-wider text-sm uppercase leading-none">
                State of Anarchy
              </h1>
              <p className="text-muted-foreground text-xs">Empire Builder</p>
            </div>
          </div>

          {/* Live balance in header */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="text-base">⚡</span>
              <span className="text-xs text-muted-foreground font-mono">
                {gameState.buildingCount} assets
              </span>
            </div>
            <div
              className={`flex items-center gap-1.5 transition-smooth ${gameState.isTicking ? "income-tick" : ""}`}
            >
              <span className="text-sm font-mono font-bold text-gold">
                G {Number(gameState.gold).toLocaleString()}
              </span>
              <span className="text-muted-foreground text-xs">/</span>
              <span className="text-sm font-mono font-bold text-silver">
                S {Number(gameState.silver).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* HUD Balance Panel */}
      <div className="bg-card border-b border-border">
        <BalanceHUD gameState={gameState} />
      </div>

      {/* Main Content */}
      <main className="flex-1 bg-background">{children}</main>

      {/* Footer */}
      <footer className="bg-muted/40 border-t border-border py-3 px-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            © {new Date().getFullYear()}.{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              Built with love using caffeine.ai
            </a>
          </span>
          <span className="text-muted-foreground/60">
            STATE OF ANARCHY v1.0
          </span>
        </div>
      </footer>

      <Toaster theme="dark" richColors />
    </div>
  );
}
