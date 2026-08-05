// Usage: Maps normalized set codes to their set-specific booster product recipes.
import foundationsRulesJson from "./fdn.json";
import type { BoosterRecipe, SetCollationRules } from "./types";
import { validateBoosterRecipe } from "./validateBoosterRecipe";

const foundationsRules = foundationsRulesJson as SetCollationRules;

for (const recipe of Object.values(foundationsRules.products)) {
  validateBoosterRecipe(recipe);
}

export const collationRulesBySetCode = {
  fdn: foundationsRules,
} as const;

export type SupportedSetCode = keyof typeof collationRulesBySetCode;

/**
 * Finds all known booster products for a set code using case-insensitive lookup.
 *
 * @param setCode The selected Magic set code.
 * @returns The set rules, or undefined when the set has no configured collation.
 */
export function getCollationRules(
  setCode: string,
): SetCollationRules | undefined {
  const normalizedCode = setCode.toLowerCase();

  if (!Object.hasOwn(collationRulesBySetCode, normalizedCode)) {
    return undefined;
  }

  return collationRulesBySetCode[normalizedCode as SupportedSetCode];
}

/**
 * Finds one booster recipe using the selected set code and product type.
 *
 * @param setCode The selected Magic set code.
 * @param productType The product key stored in the set's products object.
 * @returns The recipe, or undefined when either mapping is unsupported.
 */
export function getBoosterRecipe(
  setCode: string,
  productType: string,
): BoosterRecipe | undefined {
  const setRules = getCollationRules(setCode);

  if (!setRules || !Object.hasOwn(setRules.products, productType)) {
    return undefined;
  }

  return setRules.products[productType];
}
