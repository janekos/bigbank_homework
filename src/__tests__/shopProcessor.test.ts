import { sortShopItems } from '../utils/shopProcessor';

describe('shopProcessor', () => {
  test('sortShopItems prioritizes HP potion when lives are low', () => {
    const items: ShopItem[] = [
      { id: 'sword', name: 'Sword', cost: 100 },
      { id: 'hpot', name: 'Healing potion', cost: 50 },
      { id: 'armor', name: 'Armor', cost: 200 }
    ];
    
    const result = sortShopItems(items, 3); // lives below threshold
    expect(result[0].id).toBe('hpot');
    expect(result[1].id).toBe('armor'); // highest cost after HP potion
    expect(result[2].id).toBe('sword');
  });

  test('sortShopItems sorts by cost when lives are high', () => {
    const items: ShopItem[] = [
      { id: 'sword', name: 'Sword', cost: 100 },
      { id: 'hpot', name: 'Healing potion', cost: 50 },
      { id: 'armor', name: 'Armor', cost: 200 }
    ];
    
    const result = sortShopItems(items, 10); // lives above threshold
    expect(result[0].id).toBe('armor'); // highest cost
    expect(result[1].id).toBe('sword');
    expect(result[2].id).toBe('hpot'); // lowest cost
  });
});