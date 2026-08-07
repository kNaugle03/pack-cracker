// Usage: Defines framework-independent, extensible types for set-specific booster collation rules.

export type CardRarity = "common" | "uncommon" | "rare" | "mythic";

export type CardFinish = "nonfoil" | "traditional-foil";

/** The color bucket used only when a recipe publishes a Limited color constraint. */
export type CollationColor =
  | "white"
  | "blue"
  | "black"
  | "red"
  | "green"
  | "colorless"
  | "multicolor";

export type CardCriteria = {
  setCodes: string[];
  rarities?: CardRarity[];
  finishes?: CardFinish[];
  treatments?: string[];
  categories?: string[];
  collationColors?: CollationColor[];
};

export type PoolSelection = {
  kind: "pool";
  criteria: CardCriteria;
  /** Pool eligibility is published, but individual print-sheet odds are simulated uniformly. */
  cardSelection: "uniform-simulation";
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
  /** Published category odds are resolved first; eligible printings are then simulated uniformly. */
  cardSelection: "uniform-simulation";
};

export type SlotSelection = PoolSelection | WeightedSelection;

export type FinishDistributionOption = {
  finish: CardFinish;
  weight: number;
};

/** Requires a multi-card slot to represent a minimum number of listed colors. */
export type ColorBalance = {
  colors: CollationColor[];
  minimumDistinctColors: number;
};

export type BoosterSlot = {
  id: string;
  label: string;
  count: number;
  selection: SlotSelection;
  finishDistribution?: FinishDistributionOption[];
  colorBalance?: ColorBalance;
};

export type NonPlayableInsert = {
  count: number;
  kinds: string[];
  distribution: "not-published";
};

export type BoosterProductType =
  | "draft-booster"
  | "set-booster"
  | "play-booster"
  | "collector-booster";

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

/** Draft recipes can opt into a five-color common constraint when published for that set. */
export type DraftBoosterRecipe = BaseBoosterRecipe & {
  productType: "draft-booster";
};

/** Set Boosters have no product-wide Limited color-balance rule. */
export type SetBoosterRecipe = BaseBoosterRecipe & {
  productType: "set-booster";
};

/** Collector Boosters are fully set-specific and carry no Limited color constraint. */
export type CollectorBoosterRecipe = BaseBoosterRecipe & {
  productType: "collector-booster";
};

export type BoosterRecipe =
  | DraftBoosterRecipe
  | SetBoosterRecipe
  | PlayBoosterRecipe
  | CollectorBoosterRecipe;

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
