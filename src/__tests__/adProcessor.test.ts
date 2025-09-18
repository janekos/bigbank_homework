import { getReputationDirection, normalizeAds, sortAds } from '../utils/adProcessor';

describe('adProcessor', () => {
  test('getReputationDirection returns correct direction for help messages', () => {
    expect(getReputationDirection('Help John to fix their car')).toEqual([1, 0, 0]);
    expect(getReputationDirection('Create an advertisement campaign for Bob')).toEqual([1, 0, 0]);
    expect(getReputationDirection('Escort Alice to grassland in Townville where they can meet with their long lost dog')).toEqual([1, 0, 0]);
  });

  test('getReputationDirection returns correct direction for steal messages', () => {
    expect(getReputationDirection('Steal cat delivery to Alice and share some of the profits with the people')).toEqual([1, -1, 0]);
    expect(getReputationDirection('Investigate Bob and find out their relation to the magic sword')).toEqual([-1, 1, 0]);
    expect(getReputationDirection('Infiltrate The Guild and recover their secrets')).toEqual([0, 1, -1]);
  });

  test('normalizeAds processes unencrypted ads correctly', () => {
    const mockAds: Ad[] = [{
      adId: 'test123',
      message: 'Help John to fix their car.',
      encrypted: 0,
      reward: 100,
      expiresIn: 5,
      probability: 'Sure thing',
      probabilityValue: 0,
      viability: 0,
      reputationDirection: []
    }];

    const result = normalizeAds(mockAds);
    expect(result[0].message).toBe('Help John to fix their car');
    expect(result[0].probabilityValue).toBe(11);
    expect(result[0].reputationDirection).toEqual([1, 0, 0]);
    expect(result[0].viability).toBeGreaterThan(0);
  });

  test('sortAds sorts by probability value when other sorting disabled', () => {
    const mockAds: Ad[] = [
      { probabilityValue: 5, viability: 10, reputationDirection: [0, 0, 0] },
      { probabilityValue: 10, viability: 5, reputationDirection: [1, 0, 0] },
      { probabilityValue: 8, viability: 15, reputationDirection: [0, 1, 0] }
    ] as Ad[];

    // Mock config to disable other sorting
    jest.mock('../config', () => ({
      game: {
        useReputationDirectionSort: false,
        useViabilitySort: false
      }
    }));

    const result = sortAds(mockAds);
    expect(result[0].probabilityValue).toBe(10);
    expect(result[1].probabilityValue).toBe(8);
    expect(result[2].probabilityValue).toBe(5);
  });
});