import Types "../types/game";
import Common "../types/common";
import GameLib "../lib/game";
import Map "mo:core/Map";
import Time "mo:core/Time";

mixin (
  players : Map.Map<Common.UserId, Types.PlayerState>,
  nextBuildingId : { var value : Common.BuildingId },
) {
  // Returns the full building catalog
  public query func getCatalog() : async [Types.BuildingDef] {
    GameLib.catalog();
  };

  // Returns caller's current game state (with accrued income applied)
  public shared ({ caller }) func getState() : async Types.PlayerState {
    let now = Time.now();
    switch (players.get(caller)) {
      case null {
        let state = GameLib.initialState(now);
        players.add(caller, state);
        state;
      };
      case (?state) {
        let updated = GameLib.accrueIncome(state, now);
        players.add(caller, updated);
        updated;
      };
    };
  };

  // Purchase a building from the catalog
  public shared ({ caller }) func purchaseBuilding(kind : Types.BuildingKind) : async Types.PurchaseResult {
    let now = Time.now();
    let state = switch (players.get(caller)) {
      case null GameLib.initialState(now);
      case (?s) GameLib.accrueIncome(s, now);
    };
    let id = nextBuildingId.value;
    let result = GameLib.purchase(state, kind, id, now);
    switch (result) {
      case (#ok updatedState) {
        nextBuildingId.value += 1;
        players.add(caller, updatedState);
      };
      case _ {};
    };
    result;
  };

  // Sell an owned building for 80% refund
  public shared ({ caller }) func sellBuilding(buildingId : Common.BuildingId) : async Types.SellResult {
    let now = Time.now();
    let state = switch (players.get(caller)) {
      case null return #buildingNotOwned;
      case (?s) GameLib.accrueIncome(s, now);
    };
    let result = GameLib.sell(state, buildingId, now);
    switch (result) {
      case (#ok updatedState) {
        players.add(caller, updatedState);
      };
      case _ {};
    };
    result;
  };

  // Collect accrued passive income and return updated state
  public shared ({ caller }) func collectIncome() : async Types.PlayerState {
    let now = Time.now();
    let state = switch (players.get(caller)) {
      case null GameLib.initialState(now);
      case (?s) GameLib.accrueIncome(s, now);
    };
    players.add(caller, state);
    state;
  };
};
