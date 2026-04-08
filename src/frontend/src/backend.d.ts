import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export type PurchaseResult = {
    __kind__: "ok";
    ok: PlayerState;
} | {
    __kind__: "buildingNotFound";
    buildingNotFound: null;
} | {
    __kind__: "insufficientFunds";
    insufficientFunds: {
        hasGold: bigint;
        requiredGold: bigint;
        requiredSilver: bigint;
        hasSilver: bigint;
    };
};
export interface PlayerState {
    lastCollectedAt: Timestamp;
    gold: bigint;
    silver: bigint;
    buildings: Array<OwnedBuilding>;
}
export type SellResult = {
    __kind__: "ok";
    ok: PlayerState;
} | {
    __kind__: "buildingNotOwned";
    buildingNotOwned: null;
};
export type BuildingId = bigint;
export interface BuildingDef {
    silverIncomeBonus: bigint;
    kind: BuildingKind;
    name: string;
    description: string;
    silverCost: bigint;
    goldIncomeBonus: bigint;
    goldCost: bigint;
}
export interface OwnedBuilding {
    id: BuildingId;
    kind: BuildingKind;
    purchasedAt: Timestamp;
}
export enum BuildingKind {
    Sedan = "Sedan",
    ConvenienceStore = "ConvenienceStore",
    Mall = "Mall",
    MansionHouse = "MansionHouse",
    SmallHouse = "SmallHouse",
    Muscle = "Muscle",
    Boutique = "Boutique",
    Supercar = "Supercar",
    MediumHouse = "MediumHouse"
}
export interface backendInterface {
    collectIncome(): Promise<PlayerState>;
    getCatalog(): Promise<Array<BuildingDef>>;
    getState(): Promise<PlayerState>;
    purchaseBuilding(kind: BuildingKind): Promise<PurchaseResult>;
    sellBuilding(buildingId: BuildingId): Promise<SellResult>;
}
