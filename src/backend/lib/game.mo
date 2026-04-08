import Types "../types/game";
import Common "../types/common";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";

module {
  // Building catalog — 9 purchasable items
  public func catalog() : [Types.BuildingDef] {
    [
      // Houses
      {
        kind = #SmallHouse;
        name = "Studio Flat";
        description = "A compact urban hideout. Every empire starts somewhere.";
        goldCost = 50;
        silverCost = 20;
        goldIncomeBonus = 2;
        silverIncomeBonus = 1;
      },
      {
        kind = #MediumHouse;
        name = "Family Home";
        description = "A solid suburban base. Respectable and profitable.";
        goldCost = 200;
        silverCost = 80;
        goldIncomeBonus = 8;
        silverIncomeBonus = 4;
      },
      {
        kind = #MansionHouse;
        name = "Penthouse";
        description = "Sky-high luxury overlooking the city. Power on full display.";
        goldCost = 1000;
        silverCost = 400;
        goldIncomeBonus = 40;
        silverIncomeBonus = 20;
      },
      // Cars
      {
        kind = #Sedan;
        name = "Sedan";
        description = "Reliable four-door muscle. Blends in, gets results.";
        goldCost = 80;
        silverCost = 30;
        goldIncomeBonus = 3;
        silverIncomeBonus = 2;
      },
      {
        kind = #Muscle;
        name = "Muscle Car";
        description = "Raw horsepower and chrome. The streets know your name.";
        goldCost = 350;
        silverCost = 120;
        goldIncomeBonus = 14;
        silverIncomeBonus = 7;
      },
      {
        kind = #Supercar;
        name = "Supercar";
        description = "Zero to sixty in the blink of an eye. Top-tier status.";
        goldCost = 1500;
        silverCost = 600;
        goldIncomeBonus = 60;
        silverIncomeBonus = 30;
      },
      // Shops
      {
        kind = #ConvenienceStore;
        name = "Convenience Store";
        description = "Moves product around the clock. Small but steady cash flow.";
        goldCost = 120;
        silverCost = 50;
        goldIncomeBonus = 5;
        silverIncomeBonus = 3;
      },
      {
        kind = #Boutique;
        name = "Boutique";
        description = "High-margin luxury retail. Class and cash in one package.";
        goldCost = 500;
        silverCost = 200;
        goldIncomeBonus = 20;
        silverIncomeBonus = 10;
      },
      {
        kind = #Mall;
        name = "Shopping Mall";
        description = "A commercial empire under one roof. Pure gold, pure silver.";
        goldCost = 2500;
        silverCost = 1000;
        goldIncomeBonus = 100;
        silverIncomeBonus = 50;
      },
    ];
  };

  // Get definition for a specific building kind
  public func getDef(kind : Types.BuildingKind) : Types.BuildingDef {
    let cat = catalog();
    switch (cat.find(func(d : Types.BuildingDef) : Bool { d.kind == kind })) {
      case (?d) d;
      case null Runtime.trap("Unknown building kind");
    };
  };

  // Calculate total income rates from owned buildings (per second, in nanoseconds units)
  public func incomeRates(buildings : [Types.OwnedBuilding]) : { gold : Nat; silver : Nat } {
    let cat = catalog();
    buildings.foldLeft(
      { gold = 0; silver = 0 },
      func(acc : { gold : Nat; silver : Nat }, b : Types.OwnedBuilding) : { gold : Nat; silver : Nat } {
        switch (cat.find(func(d : Types.BuildingDef) : Bool { d.kind == b.kind })) {
          case (?d) {
            {
              gold = acc.gold + d.goldIncomeBonus;
              silver = acc.silver + d.silverIncomeBonus;
            };
          };
          case null acc;
        };
      },
    );
  };

  // Accrue passive income since last collected timestamp
  // Income is earned at a rate of (bonus per second). Time.now() returns nanoseconds.
  public func accrueIncome(state : Types.PlayerState, now : Common.Timestamp) : Types.PlayerState {
    let elapsed = now - state.lastCollectedAt; // nanoseconds
    if (elapsed <= 0) return state;
    let rates = incomeRates(state.buildings);
    // Convert nanoseconds to seconds for income calculation
    let seconds : Nat = Int.abs(elapsed) / 1_000_000_000;
    let goldEarned = rates.gold * seconds;
    let silverEarned = rates.silver * seconds;
    {
      state with
      gold = state.gold + goldEarned;
      silver = state.silver + silverEarned;
      lastCollectedAt = now;
    };
  };

  // Purchase a building — deducts cost, returns updated state or error
  public func purchase(
    state : Types.PlayerState,
    kind : Types.BuildingKind,
    nextId : Common.BuildingId,
    now : Common.Timestamp,
  ) : Types.PurchaseResult {
    let cat = catalog();
    switch (cat.find(func(d : Types.BuildingDef) : Bool { d.kind == kind })) {
      case null #buildingNotFound;
      case (?def) {
        if (state.gold < def.goldCost or state.silver < def.silverCost) {
          #insufficientFunds {
            requiredGold = def.goldCost;
            requiredSilver = def.silverCost;
            hasGold = state.gold;
            hasSilver = state.silver;
          };
        } else {
          let newBuilding : Types.OwnedBuilding = {
            id = nextId;
            kind = kind;
            purchasedAt = now;
          };
          let updatedBuildings = state.buildings.concat([newBuilding]);
          #ok {
            state with
            gold = state.gold - def.goldCost;
            silver = state.silver - def.silverCost;
            buildings = updatedBuildings;
            lastCollectedAt = now;
          };
        };
      };
    };
  };

  // Sell a building — returns 80% of cost, removes from inventory
  public func sell(
    state : Types.PlayerState,
    buildingId : Common.BuildingId,
    now : Common.Timestamp,
  ) : Types.SellResult {
    switch (state.buildings.find(func(b : Types.OwnedBuilding) : Bool { b.id == buildingId })) {
      case null #buildingNotOwned;
      case (?owned) {
        let def = getDef(owned.kind);
        let goldRefund = (def.goldCost * 80) / 100;
        let silverRefund = (def.silverCost * 80) / 100;
        let remaining = state.buildings.filter(func(b : Types.OwnedBuilding) : Bool { b.id != buildingId });
        #ok {
          state with
          gold = state.gold + goldRefund;
          silver = state.silver + silverRefund;
          buildings = remaining;
          lastCollectedAt = now;
        };
      };
    };
  };

  // Initial player state with starter balance
  public func initialState(now : Common.Timestamp) : Types.PlayerState {
    {
      gold = 100;
      silver = 50;
      lastCollectedAt = now;
      buildings = [];
    };
  };
};
