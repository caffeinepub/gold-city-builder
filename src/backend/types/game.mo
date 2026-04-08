import Common "common";

module {
  public type BuildingKind = {
    #SmallHouse;
    #MediumHouse;
    #MansionHouse;
    #Sedan;
    #Muscle;
    #Supercar;
    #ConvenienceStore;
    #Boutique;
    #Mall;
  };

  public type BuildingDef = {
    kind : BuildingKind;
    name : Text;
    description : Text;
    goldCost : Nat;
    silverCost : Nat;
    goldIncomeBonus : Nat;
    silverIncomeBonus : Nat;
  };

  public type OwnedBuilding = {
    id : Common.BuildingId;
    kind : BuildingKind;
    purchasedAt : Common.Timestamp;
  };

  public type PlayerState = {
    gold : Nat;
    silver : Nat;
    lastCollectedAt : Common.Timestamp;
    buildings : [OwnedBuilding];
  };

  public type PurchaseResult = {
    #ok : PlayerState;
    #insufficientFunds : { requiredGold : Nat; requiredSilver : Nat; hasGold : Nat; hasSilver : Nat };
    #buildingNotFound;
  };

  public type SellResult = {
    #ok : PlayerState;
    #buildingNotOwned;
  };
};
