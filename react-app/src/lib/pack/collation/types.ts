// Usage: Defines framework-independent, extensible types for set-specific booster collation rules.

export type CardRarity = "common" | "uncommon" | "rare" | "mythic";

export type CardFinish = "nonfoil" | "traditional-foil";

export type CardCriteria = {
  setCodes: string[];
  rarities?: CardRarity[];
  finishes?: CardFinish[];
  treatments?: string[];
  categories?: string[];
};

export type PoolSelection = {
  kind: "pool";
  criteria: CardCriteria;
};

export type WeightedSelectionOption = {
  id: string;
  label: string;
  weight: number;
  criteria: CardCriteria;
};

export type WeightedSelection = {
  kind: "weighted";
  options: WeightedSelectionOption[];
};

export type SlotSelection = PoolSelection | WeightedSelection;

export type FinishDistributionOption = {
  finish: CardFinish;
  weight: number;
};

export type BoosterSlot = {
  id: string;
  label: string;
  count: number;
  selection: SlotSelection;
  finishDistribution?: FinishDistributionOption[];
};

export type NonPlayableInsert = {
  count: number;
  kinds: string[];
  distribution: "not-published";
};

type BaseBoosterRecipe = {
  displayName: string;
  playableCardCount: number;
  duplicatePolicy: "allow-across-slots";
  slots: BoosterSlot[];
  displayRows: string[][];
  nonPlayableInsert?: NonPlayableInsert;
};

/** Play Booster recipe; future booster products can extend the BoosterRecipe union. */
export type PlayBoosterRecipe = BaseBoosterRecipe & {
  productType: "play-booster";
};

export type BoosterRecipe = PlayBoosterRecipe;

export type CollationSource = {
  title: string;
  url: string;
  checkedAt: string;
};

export type SetCollationRules = {
  setCode: string;
  setName: string;
  source: CollationSource;
  products: Record<string, BoosterRecipe>;
};
