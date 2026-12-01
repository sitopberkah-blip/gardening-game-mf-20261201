// Coins, seeds and harvest: the gardener's purse and basket. Seeds are bought at the
// shop, crops are harvested into the basket, and the basket is sold at market. Selling
// in a crop's own season pays a fifth more.
import { CROPS, CROP_ORDER, sellPrice } from './crops.js';

/** A fresh purse: 40 coins and a small starter handful of seeds. */
export function freshPurse() {
  return {
    coins: 40,
    earned: 0,
    seeds: { selada: 3, wortel: 2, bunga: 1, tomat: 1, labu: 0 },
    harvest: { selada: 0, wortel: 0, bunga: 0, tomat: 0, labu: 0 },
  };
}

/** Buy one seed of a kind. Returns false when the purse cannot afford it. */
export function buySeed(purse, cropId) {
  const crop = CROPS[cropId];
  if (!crop || purse.coins < crop.seedPrice) return false;
  purse.coins -= crop.seedPrice;
  purse.seeds[cropId] += 1;
  return true;
}

/** Add one harvested crop to the basket. */
export function addHarvest(purse, cropId) {
  purse.harvest[cropId] += 1;
}

/** How many crops sit in the basket in all. */
export function harvestCount(purse) {
  return CROP_ORDER.reduce((sum, id) => sum + purse.harvest[id], 0);
}

/** What the whole basket would fetch at today's market prices. */
export function harvestValue(purse, seasonId) {
  return CROP_ORDER.reduce((sum, id) => sum + purse.harvest[id] * sellPrice(CROPS[id], seasonId), 0);
}

/** Sell the whole basket. Returns the coins earned (0 when the basket is empty). */
export function sellHarvest(purse, seasonId) {
  const value = harvestValue(purse, seasonId);
  if (value <= 0) return 0;
  purse.coins += value;
  purse.earned += value;
  for (const id of CROP_ORDER) purse.harvest[id] = 0;
  return value;
}
