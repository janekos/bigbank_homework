import dotenv from 'dotenv';

dotenv.config();

export default {
  api: {
    baseUrl: process.env.API_BASE_URL || 'https://dragonsofmugloar.com/api/v2',
    timeout: parseInt(process.env.API_TIMEOUT || '10000'),
    maxRetries: parseInt(process.env.API_MAX_RETRIES || '3')
  },
  game: {
    minSafeProbabilityRank: parseInt(process.env.MIN_SAFE_PROBABILITY_RANK || '7'),
    hpPotionLivesThreshold: parseInt(process.env.HP_POTION_LIVES_THRESHOLD || '3'),
    useReputationDirectionSort: process.env.USE_REPUTATION_DIRECTION_SORT === 'true',
    useViabilitySort: process.env.USE_VIABILITY_SORT === 'true',
    viabilityProbabilityRankWeight: parseFloat(process.env.VIABILITY_PROBABILITY_RANK_WEIGHT || '1.1'),
    viabilityExpiresInWeight: parseFloat(process.env.VIABILITY_EXPIRES_IN_WEIGHT || '1.0'),
    viabilityRewardWeight: parseFloat(process.env.VIABILITY_REWARD_WEIGHT || '1.0'),
  },
};
