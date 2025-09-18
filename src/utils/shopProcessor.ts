import config from '../config';

export function sortShopItems(items: ShopItem[], lives: number): ShopItem[] {
  const costSort = (a: ShopItem, b: ShopItem) => b.cost - a.cost;

  // maintain min amount of lives by prioritizing hp potions
  if (!!config.game.hpPotionLivesThreshold && lives < config.game.hpPotionLivesThreshold) {
    const hpItemIndex = items.findIndex(item => item.id === 'hpot');
    if (hpItemIndex !== -1) {
      const [hpItem] = items.splice(hpItemIndex, 1);
      return [hpItem, ...items.sort(costSort)];
    }
  }

  return items.sort(costSort);
}