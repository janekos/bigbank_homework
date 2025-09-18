import api from '../api';
import { messagePatterns } from '../utils/adProcessor';

/*
probabilities

"Sure thing"
"Piece of cake"
"Walk in the park"
"Quite likely"
"Hmmm...."
"Gamble"
"Risky"
"Playing with fire"
"Rather detrimental"
"Suicide mission"
*/

async function collectAdInfo(): Promise<void> {
  const probabilitySet = new Set<string>();
  const messageSet = new Set<string>();
  const iterations = 100;

  console.log(`Starting ad information collection for ${iterations} games...`);

  for (let i = 1; i <= iterations; i++) {
    console.log(`${i}/${iterations}`);
    try {
      const gameState = await api.startGame();

      const ads = await api.getAds(gameState.gameId);
      ads.forEach(ad => {
        if (ad.encrypted == 1) {
          ad.probability = atob(ad.probability);
          ad.adId = atob(ad.adId);
          ad.message = atob(ad.message);
        }

        if (false && ad.probability) 
          probabilitySet.add(ad.probability);

        if (ad.message) {
          if (!Object.values(messagePatterns).some(pattern => pattern.test(ad.message))) {
            messageSet.add(ad.message);
          }
        }
      });

      await new Promise(resolve => setTimeout(resolve, 100));

    } catch (error) {
      console.error(`Error in game ${i}:`, error);
    }
  }

  console.log('\n=== COLLECTION COMPLETE ===');
  console.log('Probability values:', Array.from(probabilitySet).join(', '));
  console.log('Message values:', Array.from(messageSet).sort().join('\n'));
}

collectAdInfo()
  .then(() => {
    console.log('\nCollection finished successfully!');
    process.exit(0);
  })
  .catch(error => {
    console.error('Collection failed:', error);
    process.exit(1);
  });