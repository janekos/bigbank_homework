import api from './api';
import { messagePatternKeys, messagePatterns, normalizeAds, sortAds } from './utils/adProcessor';
import { sortShopItems } from './utils/shopProcessor';

export class Game {
  public gameId: string = '';
  public turn: number = 0;
  public lives: number = 0;
  public gold: number = 0;
  public score: number = 0;
  public level: number = 0;
  public highScore: number = 0;
  public reputation: Reputation = { people: 0, state: 0, underworld: 0 };

  private prevMessage: string = '';

  async start() : Promise<Game> {
    const gameState = await api.startGame();
    this.gameId = gameState.gameId;
    this.updateState(gameState);

    return this;
  }

  async nextMove(): Promise<void> {
    const [reputation, rawShopItems] = await Promise.all([
      api.investigateReputation(this.gameId),
      api.getShop(this.gameId),
    ]);

    if (!!this.prevMessage) {
      const patternKey = messagePatternKeys.find(p => messagePatterns[p].test(this.prevMessage)) || 'unknown';
      
      Object.keys(reputation).forEach(key => {
        if (reputation[key as keyof Reputation] !== this.reputation[key as keyof Reputation]) 
          console.log(`- Rep ${patternKey} changed ${key}: ${this.reputation[key as keyof Reputation]} -> ${reputation[key as keyof Reputation]}. Message: "${this.prevMessage}"`);
      });
    }

    this.reputation = reputation;
    const shopItems = sortShopItems(rawShopItems, this.lives);

    // try to buy something first
    for (const item of shopItems) {
      if (this.gold >= item.cost) {
        const purchaseResult = await api.buyItem(this.gameId, item.id);
        // api can return null if request fails, which allows to try next item
        if (purchaseResult === null)
          continue;

        this.updateState(purchaseResult);
        console.log(`- Bought item: ${item.name} for ${item.cost} gold.`);
        this.prevMessage = '';
        return;
      }

      // we only want to buy the first arranged item whose operation doesnt fail
      break;
    }

    const partialAds = await api.getAds(this.gameId);
    const ads = sortAds(normalizeAds(partialAds));

    for (const ad of ads) {
      const result = await api.solveAd(this.gameId, ad.adId);
      // again, api can return null if request fails, allowing to try next ad
      if (result === null)
        continue;

      this.updateState(result);
      console.log('- Tried to solve ad. Result:', result.success ? 'Success' : 'Failure', '| Probability: ', ad.probabilityValue, '| Message:', ad.message);
      this.prevMessage = ad.message;

      return;
    }

    throw new Error('No ads or shop items available or could be used. Can\'t proceed.');
  }

  public getStatusString(): string {
    return `Turn: ${this.turn}, Lives: ${this.lives}, Gold: ${this.gold}, Score: ${this.score}`;
  }

  public getReputationString(): string {
    return `People: ${this.reputation.people}, State: ${this.reputation.state}, Underworld: ${this.reputation.underworld}`;
  }

  public isGameOver(): boolean {
    return this.lives <= 0;
  }

  private updateState(state: Partial<GameState | SolveResponse | PurchaseResponse>): void {
    if ('turn' in state && state.turn !== undefined) this.turn = state.turn;
    if ('lives' in state && state.lives !== undefined) this.lives = state.lives;
    if ('gold' in state && state.gold !== undefined) this.gold = state.gold;
    if ('score' in state && state.score !== undefined) this.score = state.score;
    if ('level' in state && state.level !== undefined) this.level = state.level;
    if ('highScore' in state && state.highScore !== undefined) this.highScore = state.highScore;
  }
}