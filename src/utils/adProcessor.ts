import config from '../config';
import { rot13Decode } from './encryption';

export const probabilityRanks: Record<string, number> = {
  "Sure thing": 11,
  "Piece of cake": 10,
  "Walk in the park": 9,
  "Quite likely": 8,
  "Hmmm....": 7,
  "Gamble": 6,
  "Risky": 5,
  "Playing with fire": 4,
  "Rather detrimental": 3,
  "Suicide mission": 2,
  "Impossible": 1
};

export const messagePatterns: Record<string, RegExp> = {
  stealAndShare: /^Steal .+ delivery to .+ and share some of the profits with the people$/,
  stealSuperAwesomeDiamond: /^Steal super awesome diamond .+ from .+$/,
  steal: /^Steal .+ from .+$/,
  killAndBlame: /^Kill .+ with .+ and make .+ from .+ to take the blame$/,
  investigateAndFindRelation: /^Investigate .+ and find out their relation to the magic .+$/,
  infiltrateAndRecover: /^Infiltrate .+ and recover their secrets$/,
  helpDefending: /^Help defending .+$/,
  help: /^Help .+ (to|from) .+$/,
  escortWhereTheyCanMeet: /^Escort .+ to .+ in .+ where they can meet with their long lost .+$/,
  createAdvertCampaign: /^Create an advertisement campaign for .+$/,
  rescueWhereAreAttacked: /^Rescue .+ from .+ where they are attacked by angry .+$/,
};

export const messagePatternKeys = Object.keys(messagePatterns);

export function sortAds(ads: Ad[]): Ad[] {
  return ads.sort((a: Ad, b: Ad) => {
    if (config.game.useReputationDirectionSort) {
      const aPos = a.reputationDirection.filter(v => v > 0).length;
      const bPos = b.reputationDirection.filter(v => v > 0).length;
      if (aPos !== bPos) return aPos - bPos;
    }

    if (config.game.useViabilitySort) 
      return b.viability - a.viability;

    return b.probabilityValue - a.probabilityValue;
  });
}

export function getReputationDirection(message: string): number[] {
  switch (messagePatternKeys.find(p => messagePatterns[p].test(message))) {
    case 'help':
    case 'create':
    case 'createAdvertCampaign':
    case 'rescueWhereAreAttacked':
    case 'escortWhereTheyCanMeet':
      return [1, 0, 0];
    case 'stealAndShare':
      return [1, -1, 0];
    case 'investigateAndFindRelation':
      return [-1, 1, 0];
    case 'infiltrateAndRecover':
      return [0, 1, -1];
    default:
      return [0, 0, 0];
  }
}

export function normalizeAds(ads: Ad[]): Ad[] {
  return ads.map((ad: Ad) => {
    ad = tryDecryptAd(ad);
    ad.message = ad.message.trim().replace(/[.,]/g, '');

    const probabilityValue = probabilityRanks[ad.probability];
    if (!probabilityValue)
      throw new Error(`Unknown probability rank: ${ad.probability}`);

    const viability = 
      (probabilityRanks[ad.probability] / config.game.viabilityProbabilityRankWeight)
      * (ad.reward * config.game.viabilityRewardWeight)
      * (config.game.viabilityExpiresInWeight / ad.expiresIn);
      
    if (Number.isNaN(viability))
      throw new Error(`Calculated NaN viability for ad: ${JSON.stringify(ad)}`);

    const reputationDirection = getReputationDirection(ad.message);

    return {
      ...ad,
      probabilityValue,
      viability,
      reputationDirection
    };
  });
}

function tryDecryptAd(ad: Ad): Ad {
  if (ad.encrypted == 1) {
    ad.probability = atob(ad.probability);
    ad.adId = atob(ad.adId);
    ad.message = atob(ad.message);
  } else if (ad.encrypted == 2) {
    ad.probability = rot13Decode(ad.probability);
    ad.adId = rot13Decode(ad.adId);
    ad.message = rot13Decode(ad.message);
  }

  return ad;
}