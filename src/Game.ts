import api from './api';
import { messagePatternKeys, messagePatterns, probabilityRanks } from './utils/ads';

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

  async start() {
    const gameState = await api.startGame();
    this.gameId = gameState.gameId;
    this.updateState(gameState);
  }

  async nextMove(): Promise<void> {
    const [reputation, arrangedShopItems] = await Promise.all([
      api.investigateReputation(this.gameId),
      api.getShop(this.gameId),
    ]);

    if (!!this.prevMessage) {
      const patternKey = messagePatternKeys.find(p => messagePatterns[p].test(this.prevMessage));
      if (!patternKey)
        throw new Error(`Unknown ad message pattern: ${this.prevMessage}`);

      Object.keys(reputation).forEach(key => {
        if (reputation[key as keyof Reputation] !== this.reputation[key as keyof Reputation]) 
          console.log(`- Rep ${patternKey} changed ${key}: ${this.reputation[key as keyof Reputation]} -> ${reputation[key as keyof Reputation]}. Message: "${this.prevMessage}"`);
      });
    }

    this.reputation = reputation;
    const shopItems = this.arrangeShopItems(arrangedShopItems);
    
    // try to buy something first
    if (shopItems.length > 0 && this.gold >= shopItems[0].cost) {
      this.updateState(await api.buyItem(this.gameId, shopItems[0].id));
      console.log(`- Bought item: ${shopItems[0].name} for ${shopItems[0].cost} gold.`);
      this.prevMessage = '';
      return;
    }

    const partialAds = await api.getAds(this.gameId);
    const ads = this.arrangeAds(partialAds);

    if (ads.length > 0) {
      const result = await api.solveAd(this.gameId, ads[0].adId);
      this.updateState(result);
      console.log('- Tried to solve ad. Result:', result.success ? 'Success' : 'Failure', ' | Message:', ads[0].message);
      this.prevMessage = ads[0].message;

      return;
    }

    throw new Error('No ads or shop items available. Can\'t proceed.');
  }

  private arrangeAds(ads: Ad[]): Ad[] {
    return ads
      .map((ad: Ad) => ({
        ...ad,
        probabilityValue: probabilityRanks[ad.probability],
        // viability tries to rank ads by probability, reward and urgency
        viability: (probabilityRanks[ad.probability] / 1.1) * ad.reward * (1 / ad.expiresIn),
        reputationDirection: this.getReputationDirection(ad.message)
      }))
      .sort((a: Ad, b: Ad) => {
        const aPos = a.reputationDirection.filter(v => v > 0).length;
        const bPos = b.reputationDirection.filter(v => v > 0).length;
        if (aPos !== bPos) return aPos - bPos;

        return b.viability - a.viability;
      });
  }

  private arrangeShopItems(items: ShopItem[]): ShopItem[] {
    if (this.lives < 5) {
      const hpItemIndex = items.findIndex(item => item.id === 'hpot');
      if (hpItemIndex !== -1) {
        const [hpItem] = items.splice(hpItemIndex, 1);
        return [hpItem, ...items.sort((a, b) => b.cost - a.cost)];
      }
    }
    return items.sort((a: ShopItem, b: ShopItem) => b.cost - a.cost);
  }

  private getReputationDirection(message: string): number[] {
    // simple array mapping for easier sorting
    // { people: 1, state: 0, underworld: 0 }
    // [1, 0, 0]

    switch (messagePatternKeys.find(p => messagePatterns[p].test(message))) {
      case 'create':
      case 'escort':
        return [1, 0, 0];
      case 'stealAndShare':
        return [1, -1, 0];
      case 'help':
      case 'steal':
      case 'rescue':
      default:
        return [0, 0, 0];
    }
  }

  private updateState(state: Partial<GameState | SolveResponse | PurchaseResponse>): void {
    if ('turn' in state && state.turn !== undefined) this.turn = state.turn;
    if ('lives' in state && state.lives !== undefined) this.lives = state.lives;
    if ('gold' in state && state.gold !== undefined) this.gold = state.gold;
    if ('score' in state && state.score !== undefined) this.score = state.score;
    if ('level' in state && state.level !== undefined) this.level = state.level;
    if ('highScore' in state && state.highScore !== undefined) this.highScore = state.highScore;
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
}