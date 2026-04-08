# Design Brief

## Aesthetic Direction
Dark cinematic GTA 5-inspired UI overlay — crime-noir economy game with neon precision. HUD-like affordances. Sharp, minimal, functional.

## Tone
Cinematic crime drama with playful economy mechanics. Dark, immersive, slightly menacing. Gold = prestige & primary actions. Silver = secondary resource. Crime red = alerts & destructive.

## Differentiation
**Dual-currency visual affordance**: Gold (#FFD700 / L0.84 C0.22 H99) and Silver (#C0C0C0 / L0.82 C0.08 H58) displayed with color-coded hierarchy. Animated income tickers pulse on each gold/silver earn. Card-based inventory grid. Hero balance panel dominates viewport.

## Color Palette
| Token | OKLCH | Usage |
| --- | --- | --- |
| Gold (Primary) | 0.84 0.22 99 | Currency display, hero CTA, prestige building |
| Silver (Secondary) | 0.82 0.08 58 | Secondary currency, accents, borders |
| Crime Red (Accent) | 0.50 0.24 35 | Destructive actions, alerts, warnings |
| Background (Dark) | 0.12 0 0 | Main canvas, game world overlay |
| Card | 0.15 0 0 | Building cards, inventory items, modals |
| Foreground | 0.92 0 0 | Primary text, labels, HUD info |
| Border | 0.22 0 0 | Thin dividers, card edges |
| Muted | 0.22 0 0 | Secondary text, disabled states |

## Typography
| Family | Role | Font |
| --- | --- | --- |
| Display | H1-H3, Hero CTA | Bricolage Grotesque (700 weight) |
| Body | P, labels, UI text | DM Sans (400 weight) |
| Mono | Currency values, stats | Geist Mono (400 weight) |

## Elevation & Depth
Cards raised via `border-silver` (1px) + `bg-card` (dark charcoal). No drop shadows. Layering via background tone shifts. Hero section sits atop all with `bg-background` + gold accent border.

## Structural Zones
| Zone | Treatment | Purpose |
| --- | --- | --- |
| Hero Header | Gold accent top border, large balance display (mono font) | Primary game state snapshot |
| Left Panel | Muted border, income ticker + stats stacked | Passive growth feedback |
| Right Panel | Card grid, silver borders | Shop/marketplace, buildable items |
| Inventory | Grid of card items, sell affordance per item | Owned assets display |
| Footer | Muted text, right-aligned net worth | Summary total |

## Spacing & Rhythm
Base 4px grid. Cards padded 16px. Gap between cards: 12px. Hero section: 24px padding. Tight, scannable layout. No breathing room—HUD-like density.

## Component Patterns
- **Balance Badge**: Mono font, `text-gold` or `text-silver`, large scale (H2)
- **Card Item**: Border silver, `bg-card`, internal grid (image/icon, name, cost, CTA button)
- **Income Ticker**: Inline, `text-gold`, animates `animate-income-tick` on each earn event
- **Purchase Button**: Gold background, crime-red text for destructive (sell) actions
- **Stat Row**: Mono font for values, regular font for labels

## Motion
- **Income Tick**: 600ms ease-out scale pulse (1 → 1.08 → 1)
- **Purchase Confirm**: 400ms ease-out scale-in (0.95 → 1.02 → 1), opacity 0 → 1
- **Transitions**: All interactive elements default to `transition-smooth` (300ms cubic-bezier)

## Constraints
- No rounded corners on game UI (radii: 0 or 4px max)
- Currency values always in mono font for legibility
- Gold accent used sparingly (primary CTA, balance display, income ticks only)
- Crime red reserved for destructive/alert states only
- Gameplay clarity prioritized over decoration

## Signature Detail
**Income ticker animation**: Each gold earn triggers a +1 pulse on the balance display—visual feedback wired to game state. Creates visceral sense of growth and economy momentum.
